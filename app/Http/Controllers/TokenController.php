<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\UpdateTokensRequest;
use App\Registry\Data\Registry;
use App\Registry\Exceptions\InvalidTokenChange;
use App\Registry\RegistryPresenter;
use App\Registry\Tokens\TokenCompiler;
use App\Registry\Tokens\TokenWriter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

final class TokenController extends Controller
{
    public function index(Registry $registry, RegistryPresenter $presenter): Response
    {
        return Inertia::render('tokens/index', [
            'registry' => $presenter->summary($registry),
            'tokens' => $presenter->tokens($registry),
            'presets' => $presenter->presets($registry),
        ]);
    }

    public function update(UpdateTokensRequest $request, Registry $registry, TokenWriter $writer, TokenCompiler $compiler): RedirectResponse
    {
        try {
            $writer->apply($registry, $request->changes());
        } catch (InvalidTokenChange $exception) {
            throw ValidationException::withMessages(["changes.{$exception->index}" => $exception->getMessage()]);
        }

        $compiler->write();

        return back();
    }
}
