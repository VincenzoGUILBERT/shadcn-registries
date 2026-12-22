<?php

use App\Registry\Lint\TokenLinter;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;

beforeEach(fn () => $this->path = writableRegistries());

test('registry:css', function () {
    $this->artisan('registry:css')->assertSuccessful();

    expect(config('registry.css_output'))->toBeFile();
});

test('registry:lint succeeds without errors', function () {
    $this->artisan('registry:lint')->assertSuccessful()->expectsOutputToContain('PASS');
});

test('registry:lint fails with errors', function () {
    File::append("{$this->path}/base/ui/button.tsx", 'export const a = "z-10"');

    $this->artisan('registry:lint base')->assertFailed()->expectsOutputToContain('no-hardcoded-z-index');
    $this->artisan('registry:lint glass')->assertSuccessful();
    $this->artisan('registry:lint --app')->assertSuccessful();
    $this->artisan('registry:lint nope')->assertFailed();
});

test('registry:lint prints JSON', function () {
    Artisan::call('registry:lint base --json');

    expect(json_decode(Artisan::output(), true)[0])->toMatchArray(['registry' => 'base', 'passed' => true, 'violations' => []]);
});

test('registry:lint reports what demos ignore', function () {
    File::append("{$this->path}/base/demos/button.tsx", "\n// token-lint-ignore no-raw-color -- Code sample.\nexport const sample = '#ccc';\n");

    foreach (['computed', 'cached'] as $_) {
        app()->forgetScopedInstances();
        Artisan::call('registry:lint base --json');
        expect(json_decode(Artisan::output(), true)[0])
            ->toMatchArray(['passed' => true, 'violations' => [], 'ignoredCount' => 1])
            ->ignored->{0}->toMatchArray(['rule' => 'no-raw-color', 'severity' => 'ignored', 'snippet' => '#ccc', 'reason' => 'Code sample.'])
            ->items->button->ignoredCount->toBe(1)
            ->items->card->ignoredCount->toBe(0);
    }

    $this->artisan('registry:lint base')->assertSuccessful()->expectsOutputToContain('0 warnings, 1 ignored')->expectsOutputToContain('(Code sample.)');
});

test('registry:validate', function () {
    $this->artisan('registry:validate')->assertSuccessful();

    File::put("{$this->path}/base/items/button.json", '{"type":"registry:nope"}');
    app()->forgetScopedInstances();
    $this->artisan('registry:validate base')->assertFailed()->expectsOutputToContain('button.json');
});

test('registry:build exports every document', function () {
    $this->artisan('registry:build')->assertSuccessful();
    $output = config('registry.export_path');

    expect("{$output}/base/registry.json")->toBeFile()
        ->and("{$output}/base/theme-ocean.json")->toBeFile()
        ->and(File::json("{$output}/glass/glass-card.json"))->toBe($this->getJson('/r/glass/glass-card.json')->json());
});

test('registry:make creates a registry extending base', function () {
    $this->artisan('registry:make motion')->assertSuccessful();

    expect(File::json("{$this->path}/motion/manifest.json"))->toBe([
        'name' => 'motion',
        'namespace' => '@motion',
        'title' => 'Motion',
        'description' => '',
        'extends' => ['base'],
        'prefix' => 'motion-',
        'categories' => ['actions', 'layout'],
    ])->and(registry('motion')->tokens)->toBe([]);
});

test('registry:make accepts options', function () {
    $this->artisan('registry:make solo --extends= --prefix=')->assertSuccessful();

    expect(registry('solo'))->extends->toBe([])->prefix->toBe('');
});

test('registry:make refuses', function (string $arguments) {
    $this->artisan("registry:make {$arguments}")->assertFailed();
})->with(['base', 'Bad_Name', 'app', 'motion --extends=nope', 'motion --prefix=Bad']);

test('registry:item creates a component that follows the rules', function () {
    $this->artisan('registry:item glass price-tag --category=layout')->assertSuccessful();

    $item = registry('glass')->items['glass-price-tag'];

    expect($item->category)->toBe('layout')
        ->and($item->title)->toBe('Glass Price Tag')
        ->and($item->files[0]['path'])->toBe('ui/glass-price-tag.tsx')
        ->and(file_get_contents("{$this->path}/glass/ui/glass-price-tag.tsx"))->toContain('function GlassPriceTag(', 'glassPriceTagVariants')
        ->and(file_get_contents("{$this->path}/glass/demos/glass-price-tag.tsx"))->toContain("from '@/registry/glass/ui/glass-price-tag'")
        ->and(app(TokenLinter::class)->lint(registry('glass'))->report->violations)->toBe([]);
});

test('registry:item refuses', function (string $arguments) {
    $before = File::allFiles($this->path);

    $this->artisan("registry:item {$arguments}")->assertFailed();

    expect(File::allFiles($this->path))->toHaveCount(count($before));
})->with([
    'existing item' => ['base button'],
    'existing item without metadata' => ['base card'],
    'existing prefixed item' => ['glass card'],
    'reserved name' => ['base tokens'],
    'reserved prefix' => ['base theme-dark'],
    'invalid name' => ['base ../evil'],
    'unknown registry' => ['nope button'],
    'unknown category' => ['base thing --category=nope'],
]);
