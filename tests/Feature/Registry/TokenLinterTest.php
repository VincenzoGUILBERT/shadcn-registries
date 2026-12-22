<?php

use App\Registry\Lint\LintReports;
use App\Registry\Lint\LintViolation;
use App\Registry\Lint\TokenLinter;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

/**
 * @return list<string> `severity rule` of each violation of a registry
 */
function violationsAfter(string $registry, string $file, array $json): array
{
    $path = writableRegistries()."/{$registry}/{$file}";
    File::put($path, json_encode(array_replace_recursive(File::exists($path) ? File::json($path) : [], $json)));

    return array_map(
        fn (LintViolation $violation): string => "{$violation->severity} {$violation->rule}",
        app(TokenLinter::class)->lint(registry($registry))->report->violations,
    );
}

test('the fixtures are clean', function (string $registry) {
    expect(app(TokenLinter::class)->lint(registry($registry))->report->violations)->toBe([]);
})->with(['base', 'glass', 'bare']);

test('structural rules on item tokens', function (array $token, array $expected, string $name = 'button-radius') {
    expect(violationsAfter('base', 'items/button.json', ['tokens' => [$name => $token]]))->toBe($expected);
})->with([
    'semantic reference' => [['value' => 'var(--radius)'], []],
    'component reference' => [['value' => 'var(--button-border)'], []],
    'Tailwind variable' => [['value' => 'calc(var(--spacing) * 2)'], []],
    'primitive reference' => [['value' => 'var(--level-50)'], ['error tier3-references']],
    'raw colour' => [['value' => '#fff'], ['error tier3-references']],
    'shade derived from a token' => [['value' => 'oklch(from var(--primary) 0.9 c h)'], []],
    'raw dimension' => [['value' => '12px'], ['warning tier3-references']],
    'undeclared reference' => [['value' => 'var(--nope)'], ['error dangling-reference']],
    'runtime variable' => [['value' => 'var(--anchor-width)'], ['error dangling-reference']],
    'unknown type' => [['type' => 'nope'], ['error invalid-token']],
    'value and modes' => [['light' => 'var(--radius)'], ['error invalid-token']],
    'unused token' => [['type' => 'radius', 'value' => 'var(--radius)'], ['warning unused-token'], 'button-other'],
    'wrong name' => [['type' => 'radius', 'value' => 'var(--radius)'], ['error tier3-naming', 'warning unused-token'], 'other'],
    'redeclared semantic token' => [['type' => 'shadow', 'value' => 'var(--button-radius)'], ['error tier3-naming', 'warning unused-token', 'error invalid-token'], 'elevation'],
]);

test('structural rules on semantic tokens', function (array $token, array $expected) {
    expect(violationsAfter('base', 'tokens/semantic.json', ['tokens' => ['other' => $token]]))->toBe($expected);
})->with([
    'primitive reference' => [['type' => 'color', 'value' => 'var(--neutral-0)'], []],
    'raw colour' => [['type' => 'color', 'value' => 'oklch(1 0 0)'], ['warning tier2-literal']],
    'undeclared reference' => [['type' => 'color', 'value' => 'var(--nope)'], ['error dangling-reference']],
    'theme variable with modes' => [['type' => 'radius', 'theme' => true, 'light' => 'var(--radius)', 'dark' => 'var(--radius)'], ['error invalid-token']],
    'single mode' => [['type' => 'color', 'light' => 'var(--neutral-0)'], ['error invalid-token']],
]);

test('primitives cannot depend on the mode', function () {
    expect(violationsAfter('base', 'tokens/primitive.json', ['tokens' => ['other' => ['type' => 'color', 'light' => '#fff', 'dark' => '#000']]]))
        ->toBe(['error invalid-token']);
});

test('tokens of an extended registry cannot be redeclared', function () {
    expect(violationsAfter('glass', 'tokens/semantic.json', ['tokens' => ['radius' => ['type' => 'radius', 'value' => 'var(--duration-fast)']]]))
        ->toBe(['error invalid-token']);
});

test('presets may only override shared tokens', function (array $tokens, array $expected) {
    expect(violationsAfter('base', 'themes/ocean.json', ['tokens' => $tokens]))->toBe($expected);
})->with([
    'undeclared' => [['nope' => ['value' => '1']], ['error dangling-reference']],
    'component token' => [['button-radius' => ['value' => '1px']], ['error dangling-reference']],
    'undeclared reference' => [['radius' => ['value' => 'var(--nope)']], ['error dangling-reference']],
    'inlined theme variable' => [['radius-md' => ['value' => '1px']], ['warning invalid-token']],
]);

test('hooks carry the prefix after `use`', function (string $name, array $expected) {
    $path = writableRegistries().'/glass';
    mkdir("{$path}/hooks");
    file_put_contents("{$path}/hooks/{$name}.ts", 'export const useTilt = () => 1;');
    file_put_contents("{$path}/items/{$name}.json", '{"type":"registry:hook"}');

    expect(array_column(app(TokenLinter::class)->lint(registry('glass'))->forItem($name)->violations, 'suggestion'))->toBe($expected);
})->with([
    ['use-glass-tilt', []],
    ['use-tilt', ['Rename it to `use-glass-tilt`.']],
]);

test('item names carry the registry prefix', function () {
    expect(violationsAfter('glass', 'manifest.json', ['prefix' => 'frost-']))->toBe(['error prefix']);
});

test('missing files are reported', function () {
    expect(violationsAfter('base', 'items/button.json', ['files' => [
        ['path' => 'ui/button.tsx', 'type' => 'registry:ui'],
        ['path' => 'ui/nope.tsx', 'type' => 'registry:ui'],
    ]]))->toBe(['error missing-file']);
});

test('item reports cover the component, its helpers, its demo and its JSON', function () {
    $path = writableRegistries().'/base';
    File::append("{$path}/lib/media.ts", 'export const a = "z-10"');
    File::append("{$path}/demos/button.tsx", 'export const b = "z-10"');
    File::append("{$path}/ui/button.tsx", 'export const c = "z-10"');

    $report = app(TokenLinter::class)->lint(registry('base'));

    expect($report->report->errorCount)->toBe(3)
        ->and($report->forItem('button')->errorCount)->toBe(2)
        ->and($report->forItem('card')->errorCount)->toBe(1);
});

test('the application is linted against every registry', function () {
    $path = writableRegistries();
    File::makeDirectory("{$path}/../pages/nested", recursive: true);
    File::put("{$path}/../pages/nested/a.tsx", '<i className="bg-(--glass-tint) w-(--shell-width) p-[3px]" />');
    File::put("{$path}/../shell.css", ':root { --shell-width: 1rem; }');
    config(['registry.lint.app_paths' => ["{$path}/../pages"], 'registry.lint.app_stylesheets' => ["{$path}/../shell.css"]]);

    $report = app(LintReports::class)->forApp();

    expect($report->registry)->toBe('app')
        ->and(rules($report->report->violations))->toBe(['no-arbitrary-literal'])
        ->and($report->toArray()['items'])->toEqual((object) []);
});

test('reports are cached until a file changes', function () {
    $file = writableRegistries().'/base/ui/button.tsx';
    $lint = function (): int {
        app()->forgetScopedInstances();

        return app(LintReports::class)->forRegistry(registry('base'))->report->errorCount;
    };

    expect($lint())->toBe(0);

    Cache::store('array')->forever('registry-lint:base', [
        ...Cache::store('array')->get('registry-lint:base'),
        'violations' => [(new LintViolation('cached', 'error', 'a', 1, 1, 'a', 'a'))->toArray()],
    ]);
    expect($lint())->toBe(1);

    File::append($file, 'export const a = "z-10 z-20"');
    expect($lint())->toBe(2);
});
