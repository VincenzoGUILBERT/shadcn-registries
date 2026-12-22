<?php

use App\Registry\RegistryRepository;
use App\Studio\DraftStatus;
use App\Studio\Validation\DraftValidator;
use Illuminate\Support\Facades\Process;
use Inertia\Testing\AssertableInertia as Assert;

require_once __DIR__.'/StudioHelpers.php';

beforeEach(function () {
    $this->registries = useStudio();
});

test('nothing exists outside the local environment', function () {
    $draft = createDraft()->id;
    app()->detectEnvironment(fn () => 'production');

    $this->get(route('studio.index'))->assertNotFound();
    $this->post(route('studio.store'))->assertNotFound();
    $this->get(route('studio.show', $draft))->assertNotFound();
    $this->post(route('studio.message', $draft))->assertNotFound();
    $this->post(route('studio.validate', $draft))->assertNotFound();
    $this->post(route('studio.promote', $draft))->assertNotFound();
    $this->delete(route('studio.destroy', $draft))->assertNotFound();
    $this->post(route('studio.registries.store'))->assertNotFound();
    $this->post(route('studio.items.store'))->assertNotFound();
});

test('index', function () {
    config(['studio.anthropic.key' => null]);
    $draft = createDraft();

    $this->get(route('studio.index'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('studio/index')
        ->where('settings.isConfigured', false)
        ->where('settings.defaultModel', 'claude-opus-5-6')
        ->has('settings.models', 3)
        ->where('settings.models.2', ['id' => 'claude-haiku-5-5', 'label' => 'Haiku 5.5', 'description' => 'Quick drafts of simple components'])
        ->has('registries', 3)
        ->where('registries.2.prefix', 'glass-')
        ->has('drafts', 1)
        ->where('drafts.0.id', $draft->id)
        ->where('drafts.0.model', 'Opus 5.6')
        ->where('drafts.0.status', 'new'));
});

test('an unknown default model falls back to the first one', function () {
    config(['studio.anthropic.key' => 'key', 'studio.default_model' => 'nope']);

    $this->get(route('studio.index'))->assertInertia(fn (Assert $page) => $page
        ->where('settings.isConfigured', true)
        ->where('settings.defaultModel', 'claude-opus-5-6'));
});

test('creating a draft applies the prefix of the registry', function () {
    $response = $this->post(route('studio.store'), [
        'registry' => 'glass', 'item' => 'stat', 'prompt' => 'A stat tile', 'model' => 'claude-sonnet-5-6',
    ]);

    $id = basename(glob("{$this->registries}/_drafts/glass-stat-*")[0]);
    $response->assertRedirect(route('studio.show', $id));

    $this->get(route('studio.show', $id))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('studio/show')
        ->where('draft.item', 'glass-stat')
        ->where('draft.alias', "_drafts/{$id}")
        ->where('draft.prompt', 'A stat tile')
        ->where('draft.entries', [])
        ->where('draft.files.0', ['path' => 'ui/glass-stat.tsx', 'content' => null])
        ->where('draft.report', null));
});

test('invalid drafts', function (array $input, string $field) {
    $this->post(route('studio.store'), [
        'registry' => 'base', 'item' => 'stat', 'prompt' => 'x', 'model' => 'claude-opus-5-6', ...$input,
    ])->assertSessionHasErrors($field);
})->with([
    'registry' => [['registry' => '_drafts'], 'registry'],
    'existing item' => [['item' => 'button'], 'item'],
    'item name' => [['item' => '../x'], 'item'],
    'model' => [['model' => 'gpt'], 'model'],
    'prompt' => [['prompt' => ''], 'prompt'],
]);

test('unknown drafts', function (string $id) {
    $this->get("/studio/drafts/{$id}")->assertNotFound();
})->with(['nope', '..', 'draft', 'a.b']);

test('drafts are neither registries nor published', function () {
    writeComponent($draft = createDraft());

    expect(array_keys(app(RegistryRepository::class)->all()))->toBe(['bare', 'base', 'glass'])
        ->and(app(RegistryRepository::class)->allTokens()->resolve('glass-stat-radius'))->toBeNull();

    $this->get('/r/_drafts/registry.json')->assertNotFound();
    $this->get("/r/{$draft->id}/glass-stat.json")->assertNotFound();
    $this->get('/registries/_drafts')->assertNotFound();
});

test('tokens resolve against the target registry', function () {
    // glass-tint belongs to glass, primary to base, which glass extends.
    writeComponent($draft = createDraft(), 'bg-(--glass-tint) text-primary');
    expect(app(DraftValidator::class)->validate($draft)->lint->violations)->toBe([]);

    writeComponent($draft = createDraft('stat', 'base'), 'bg-(--glass-tint)');
    expect(rules(app(DraftValidator::class)->validate($draft)->lint->violations))->toBe(['unknown-token']);
});

test('missing files are violations', function () {
    $report = app(DraftValidator::class)->validate(createDraft());

    expect($report->passed())->toBeFalse()
        ->and(rules($report->lint->violations))->toBe(['missing-file'])
        ->and($report->lint->errorCount)->toBe(3);
});

test('validating from the page', function () {
    writeComponent($draft = createDraft(), 'bg-blue-500');

    $this->post(route('studio.validate', $draft->id))->assertRedirect();

    expect(reloaded($draft)->status)->toBe(DraftStatus::Failing);
    $this->get(route('studio.show', $draft->id))->assertInertia(fn (Assert $page) => $page
        ->where('draft.report.passed', false)
        ->where('draft.isReportStale', false)
        ->where('draft.tokens.0.name', 'glass-stat-radius')
        ->where('draft.css', ':root{--glass-stat-radius:var(--radius-md);}')
        ->where('draft.controls.0.prop', 'label'));

    file_put_contents("{$draft->path}/ui/glass-stat.tsx", '');
    $this->get(route('studio.show', $draft->id))->assertInertia(fn (Assert $page) => $page->where('draft.isReportStale', true));
});

test('a compiler that cannot run is reported without failing the draft', function () {
    Process::fake(['*' => Process::result(errorOutput: 'tsc: not found', exitCode: 127)]);
    writeComponent($draft = createDraft());
    $report = app(DraftValidator::class)->validate($draft);

    expect($report->passed())->toBeTrue()
        ->and($report->typecheck->problem)->toContain('tsc: not found');
});

test('errors of the files a draft imports are left out', function () {
    writeComponent($draft = createDraft());
    Process::fake(['*' => Process::result(
        "resources/js/registry/base/ui/button.tsx(1,1): error TS1: Elsewhere.\n".config('studio.typecheck.path')."/{$draft->id}/contract.ts"."(4,14): error TS2741: Property 'default' is missing.\n",
        exitCode: 2,
    )]);
    $diagnostics = app(DraftValidator::class)->validate($draft)->typecheck->diagnostics;

    expect($diagnostics)->toHaveCount(1)
        ->and($diagnostics[0]->file)->toBe('demos/glass-stat.tsx')
        ->and(is_dir(config('studio.typecheck.path')."/{$draft->id}"))->toBeFalse();
});

test('promoting', function () {
    writeComponent($draft = createDraft());

    $this->post(route('studio.promote', $draft->id))->assertRedirect(route('items.show', ['glass', 'glass-stat']));

    expect(is_dir($draft->path))->toBeFalse()
        ->and(is_file("{$this->registries}/glass/ui/glass-stat.tsx"))->toBeTrue()
        ->and(is_file("{$this->registries}/glass/items/glass-stat.json"))->toBeTrue()
        ->and(file_get_contents("{$this->registries}/glass/demos/glass-stat.tsx"))->toContain("from '@/registry/glass/ui/glass-stat'")
        ->and(file_get_contents(config('registry.css_output')))->toContain('--glass-stat-radius: var(--radius-md);');

    $this->get(route('items.show', ['glass', 'glass-stat']))->assertOk();
    $this->get('/r/glass/glass-stat.json')->assertOk();
    $this->get(route('studio.show', $draft->id))->assertRedirect(route('items.show', ['glass', 'glass-stat']));
});

test('promoting is refused', function (string $class, bool $exists, string $message) {
    writeComponent($draft = createDraft(), $class);

    if ($exists) {
        file_put_contents("{$this->registries}/glass/ui/glass-stat.tsx", 'mine');
    }

    $this->post(route('studio.promote', $draft->id))->assertSessionHasErrors('draft');

    expect(session('errors')->first('draft'))->toContain($message)
        ->and($draft->contents())->toHaveCount(3)
        ->and(is_file("{$this->registries}/glass/items/glass-stat.json"))->toBeFalse()
        ->and(is_file("{$this->registries}/glass/ui/glass-stat.tsx"))->toBe($exists);
})->with([
    'errors' => ['bg-blue-500', false, 'still has errors'],
    'existing item' => ['bg-background', true, 'already exists'],
]);

test('discarding', function () {
    $draft = createDraft();
    $this->delete(route('studio.destroy', $draft->id))->assertRedirect(route('studio.index'));

    expect(is_dir($draft->path))->toBeFalse();
});

test('scaffolding a registry', function () {
    $this->post(route('studio.registries.store'), ['name' => 'motion', 'extends' => 'base', 'prefix' => 'motion-'])
        ->assertRedirect(route('registries.show', 'motion'));

    expect(json_decode(file_get_contents("{$this->registries}/motion/manifest.json"), true))
        ->toMatchArray(['name' => 'motion', 'extends' => ['base'], 'prefix' => 'motion-']);

    $this->post(route('studio.registries.store'), ['name' => 'motion'])->assertSessionHasErrors('name');
    $this->post(route('studio.registries.store'), ['name' => 'other', 'extends' => 'nope'])->assertSessionHasErrors('extends');
});

test('scaffolding a component', function () {
    $this->post(route('studio.items.store'), ['registry' => 'glass', 'name' => 'panel'])
        ->assertRedirect(route('items.show', ['glass', 'glass-panel']));

    expect(is_file("{$this->registries}/glass/ui/glass-panel.tsx"))->toBeTrue();

    $this->post(route('studio.items.store'), ['registry' => 'glass', 'name' => 'panel'])->assertSessionHasErrors('name');
});
