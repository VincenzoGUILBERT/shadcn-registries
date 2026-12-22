<?php

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['inertia.testing.ensure_pages_exist' => false]);
    $this->withoutVite();
});

test('shared props', function () {
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
        ->where('app', ['name' => config('app.name'), 'canWrite' => false, 'baseUrl' => 'http://localhost:8000'])
        ->has('nav', 3)
        ->where('nav.1', [
            'name' => 'base',
            'namespace' => '@base',
            'title' => 'Base',
            'categories' => ['actions', 'layout'],
            'presets' => [['name' => 'ocean', 'title' => 'Ocean']],
            'itemCount' => 2,
            'lintPassed' => true,
            'items' => [
                ['name' => 'button', 'title' => 'Button', 'category' => 'actions', 'lintPassed' => true],
                ['name' => 'card', 'title' => 'Card', 'category' => 'uncategorized', 'lintPassed' => true],
            ],
        ]));
});

test('overview', function () {
    $this->get(route('home'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('overview')
        ->has('registries', 3)
        ->where('registries.1', [
            'name' => 'base',
            'namespace' => '@base',
            'title' => 'Base',
            'description' => 'Shared foundation.',
            'extends' => [],
            'prefix' => '',
            'categories' => ['actions', 'layout'],
            'itemCount' => 2,
            'tokenCounts' => ['primitive' => 6, 'semantic' => 9, 'component' => 2],
            'presets' => [[
                'name' => 'ocean',
                'registry' => 'base',
                'title' => 'Ocean',
                'description' => 'Blue actions.',
                'tokens' => [
                    'primary' => ['light' => 'var(--blue-600)', 'dark' => 'var(--neutral-0)'],
                    'background' => ['value' => 'var(--neutral-0)'],
                    'radius' => ['value' => '1rem'],
                ],
            ]],
            'lint' => ['passed' => true, 'errorCount' => 0, 'warningCount' => 0, 'ignoredCount' => 0],
            'urlTemplate' => 'http://localhost:8000/r/base/{name}.json',
            'requires' => [],
        ])
        ->where('registries.2.requires', [['namespace' => '@base', 'urlTemplate' => 'http://localhost:8000/r/base/{name}.json']])
        ->where('registries.2.presets.0.registry', 'base'));
});

test('registry', function () {
    $this->get(route('registries.show', 'base'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('registries/show')
        ->where('registry.name', 'base')
        ->where('items.0', [
            'name' => 'button',
            'registry' => 'base',
            'type' => 'registry:ui',
            'title' => 'Button',
            'description' => 'Triggers an action.',
            'category' => 'actions',
            'tokenCount' => 2,
            'hasDemo' => true,
            'lint' => ['passed' => true, 'errorCount' => 0, 'warningCount' => 0, 'ignoredCount' => 0],
        ])
        ->where('items.1.hasDemo', false));
});

test('item', function () {
    $this->get(route('items.show', ['base', 'button']))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('items/show')
        ->has('item', fn (Assert $item) => $item
            ->where('files.0.path', 'ui/button.tsx')
            ->where('demoSource', file_get_contents(base_path('tests/Fixtures/registry/base/demos/button.tsx')))
            ->where('dependencies', ['@base-ui/react', 'class-variance-authority', 'cn', 'extra-package'])
            ->where('registryDependencies', ['@base/tokens'])
            ->where('tokens.0.name', 'button-radius')
            ->where('usedTokens', fn ($tokens) => $tokens->pluck('name')->all() === ['neutral-0', 'neutral-900', 'ms-150', 'primary', 'shade', 'radius', 'radius-md', 'duration-fast'])
            ->where('controls', [['prop' => 'children', 'type' => 'text', 'default' => 'Button']])
            ->where('lintReport', ['passed' => true, 'errorCount' => 0, 'warningCount' => 0, 'ignoredCount' => 0, 'violations' => [], 'ignored' => []])
            ->where('installCommand', 'npx shadcn@latest add @base/button')
            ->where('jsonUrl', 'http://localhost:8000/r/base/button.json')
            ->where('previous', null)
            ->where('next', ['name' => 'card', 'title' => 'Card'])
            ->etc()));
});

test('an item without demo nor metadata', function () {
    $this->get(route('items.show', ['glass', 'glass-card']))->assertInertia(fn (Assert $page) => $page
        ->where('item.demoSource', null)
        ->where('item.controls', [])
        ->where('item.next', null)
        ->where('item.usedTokens', fn ($tokens) => $tokens->pluck('name')->all() === ['neutral-0', 'neutral-900', 'ms-300', 'background', 'duration-slow', 'glass-tint']));
});

test('tokens include those of the extended registries', function () {
    $this->get(route('tokens.index', 'glass'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tokens/index')
        ->where('presets.0.name', 'ocean')
        ->where('presets.0.registry', 'base')
        ->where('tokens.0.name', 'glass-tint')
        ->where('tokens', function ($tokens) {
            $tokens = $tokens->keyBy('name');

            expect($tokens)->toHaveCount(19)
                ->and($tokens['background'])->toBe([
                    'name' => 'background',
                    'registry' => 'base',
                    'tier' => 'semantic',
                    'type' => 'color',
                    'description' => 'Page background.',
                    'group' => 'surface',
                    'value' => null,
                    'light' => 'var(--neutral-0)',
                    'dark' => 'var(--neutral-900)',
                    'item' => null,
                    'theme' => '--color-background',
                    'references' => ['neutral-0', 'neutral-900'],
                    'referencedBy' => ['glass-tint'],
                    'usedBy' => ['base/card'],
                ])
                ->and($tokens['radius-md']['usedBy'])->toBe(['base/card'])
                ->and($tokens['radius-md']['referencedBy'])->toBe(['button-radius'])
                ->and($tokens['elevation']['usedBy'])->toBe(['base/card'])
                ->and($tokens['glass-card-surface'])->toMatchArray(['tier' => 'component', 'item' => 'glass-card', 'usedBy' => ['glass/glass-card']]);

            return true;
        }));
});

test('lint', function () {
    $this->get(route('lint.index'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('lint/index')
        ->where('reports', fn ($reports) => $reports->pluck('registry')->all() === ['bare', 'base', 'glass', 'app'])
        ->has('reports.1.items.button', fn (Assert $report) => $report
            ->where('passed', true)->where('errorCount', 0)->where('warningCount', 0)->where('ignoredCount', 0)->where('violations', [])->where('ignored', [])));
});

test('the preview document', function () {
    $this->get(route('preview'))->assertOk()->assertSee('id="preview"', false);
});

test('a hook has a page of its own', function () {
    $path = writableRegistries().'/base';
    file_put_contents("{$path}/items/use-media.json", '{"type":"registry:hook","title":"useMedia"}');

    $this->get(route('items.show', ['base', 'use-media']))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('item.type', 'registry:hook')
        ->where('item.hasDemo', false)
        ->where('item.demoSource', null)
        ->where('item.files.0.path', 'hooks/use-media.ts')
        ->where('item.installCommand', 'npx shadcn@latest add @base/use-media')
        ->where('item.lintReport.passed', true));
});

test('unknown pages', function (string $url) {
    $this->get($url)->assertNotFound();
})->with(['/registries/nope', '/registries/nope/tokens', '/registries/base/items/nope', '/registries/_drafts']);
