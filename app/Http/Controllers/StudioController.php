<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreDraftRequest;
use App\Registry\Exceptions\ScaffoldingFailed;
use App\Registry\RegistryRepository;
use App\Registry\Scaffolder;
use App\Studio\Anthropic\AnthropicClient;
use App\Studio\ComponentGenerator;
use App\Studio\Draft;
use App\Studio\DraftLock;
use App\Studio\DraftRepository;
use App\Studio\DraftStatus;
use App\Studio\Exceptions\StudioException;
use App\Studio\Promoter;
use App\Studio\ServerSentEvents;
use App\Studio\StudioPresenter;
use App\Studio\Validation\DraftValidator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class StudioController extends Controller
{
    public function index(StudioPresenter $presenter): Response
    {
        return Inertia::render('studio/index', [
            'settings' => $presenter->settings(),
            'registries' => $presenter->registries(),
            'drafts' => $presenter->drafts(),
        ]);
    }

    public function store(StoreDraftRequest $request, RegistryRepository $registries, Scaffolder $scaffolder, DraftRepository $drafts): RedirectResponse
    {
        $registry = $registries->find($request->string('registry')->toString()) ?? abort(404);

        try {
            $item = $scaffolder->newItemName($registry, $request->string('item')->toString());
        } catch (ScaffoldingFailed $exception) {
            throw ValidationException::withMessages(['item' => $exception->getMessage()]);
        }

        $draft = $drafts->create($registry, $item, $request->string('prompt')->toString(), $request->string('model')->toString());

        return to_route('studio.show', $draft->id);
    }

    public function show(Draft $draft, StudioPresenter $presenter): Response
    {
        return Inertia::render('studio/show', [
            'settings' => $presenter->settings(),
            'draft' => $presenter->draft($draft),
        ]);
    }

    /**
     * Streams the answer to a message. The generation stops when the client disconnects.
     */
    public function message(Request $request, Draft $draft, AnthropicClient $client, ComponentGenerator $generator, StudioPresenter $presenter): StreamedResponse
    {
        $request->validate(['text' => ['required', 'string', 'max:20000']]);

        if (! $client->isConfigured()) {
            throw ValidationException::withMessages(['text' => 'Set ANTHROPIC_API_KEY in your .env file first.']);
        }

        $lock = $this->lock($draft);
        $text = $request->string('text')->toString();

        return response()->stream(static function () use ($draft, $text, $generator, $presenter, $lock): void {
            // Disconnections are noticed by the events, which leave the draft in a consistent state.
            ignore_user_abort(true);
            set_time_limit(0);

            $events = new ServerSentEvents($presenter->draft(...));

            try {
                $generator->generate($draft, $text, $events);
                $events->done();
            } finally {
                $lock->release();
            }
        }, headers: [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache, no-transform',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    public function validateDraft(Draft $draft, DraftValidator $validator, DraftRepository $drafts): RedirectResponse
    {
        $lock = $this->lock($draft);

        try {
            $report = $validator->validate($draft);
        } catch (StudioException $exception) {
            throw ValidationException::withMessages(['draft' => $exception->getMessage()]);
        }

        $draft->status = $report->passed() ? DraftStatus::Ready : DraftStatus::Failing;
        $drafts->save($draft);
        $lock->release();

        return back();
    }

    public function promote(Draft $draft, Promoter $promoter): RedirectResponse
    {
        $lock = $this->lock($draft);

        try {
            $promoter->promote($draft);
        } catch (StudioException $exception) {
            throw ValidationException::withMessages(['draft' => $exception->getMessage()]);
        } finally {
            $lock->release();
        }

        return to_route('items.show', [$draft->registry, $draft->item]);
    }

    public function destroy(Draft $draft, DraftRepository $drafts): RedirectResponse
    {
        $lock = $this->lock($draft);
        $drafts->delete($draft);
        $lock->release();

        return to_route('studio.index');
    }

    private function lock(Draft $draft): DraftLock
    {
        return DraftLock::acquire($draft) ?? abort(409, 'Claude is already working on this draft.');
    }
}
