<?php

use App\Registry\ItemBuilder;
use App\Registry\Schema\RegistrySchemas;
use Illuminate\Support\Facades\File;

function build(string $registry, string $item): ?array
{
    return app(ItemBuilder::class)->build(registry($registry), $item);
}

test('a component item inlines its source and its tokens', function () {
    $item = build('base', 'button');

    expect($item)->toMatchArray([
        '$schema' => 'https://ui.shadcn.com/schema/registry-item.json',
        'name' => 'button',
        'type' => 'registry:ui',
        'title' => 'Button',
        'description' => 'Triggers an action.',
        'categories' => ['actions'],
        'dependencies' => ['@base-ui/react', 'class-variance-authority', 'cn', 'extra-package'],
        'registryDependencies' => ['@base/tokens'],
        'cssVars' => [
            'light' => ['button-radius' => 'var(--radius-md)', 'button-border' => 'var(--shade)'],
            'dark' => ['button-border' => 'var(--primary)'],
        ],
    ])->and($item['files'])->toBe([[
        'path' => 'registry/base/ui/button.tsx',
        'type' => 'registry:ui',
        'content' => file_get_contents(base_path('tests/Fixtures/registry/base/ui/button.tsx')),
    ]]);
});

test('hooks and lib files are followed and shipped', function () {
    $item = build('base', 'card');

    expect($item['files'])->sequence(
        fn ($file) => $file->toMatchArray(['path' => 'registry/base/ui/card.tsx', 'type' => 'registry:ui']),
        fn ($file) => $file->toMatchArray(['path' => 'registry/base/hooks/use-media.ts', 'type' => 'registry:hook']),
        fn ($file) => $file->toMatchArray(['path' => 'registry/base/lib/media.ts', 'type' => 'registry:lib']),
    )
        ->and($item['dependencies'])->toBe(['es-toolkit', 'lucide-react'])
        ->and($item['registryDependencies'])->toBe(['@base/tokens', '@base/button']);
});

test('items depend on the tokens of the extended registries', function () {
    expect(build('glass', 'glass-card')['registryDependencies'])->toBe(['@base/tokens', '@glass/tokens', '@base/card'])
        ->and(build('glass', 'tokens')['registryDependencies'])->toBe(['@base/tokens'])
        ->and(build('base', 'tokens'))->not->toHaveKey('registryDependencies');
});

test('the tokens item holds the shared tokens only', function () {
    $item = build('base', 'tokens');

    expect($item['type'])->toBe('registry:theme')
        ->and($item)->not->toHaveKey('files')
        ->and($item['cssVars']['theme'])->toBe([
            'color-background' => 'var(--background)',
            'color-primary' => 'var(--primary)',
            'radius-md' => 'calc(var(--radius) * 0.8)',
            'shadow-raised' => 'var(--elevation)',
        ])
        ->and($item['cssVars']['light'])->toHaveKeys(['neutral-0', 'background', 'duration-fast'])
        ->and($item['cssVars']['light'])->not->toHaveKeys(['radius-md', 'button-radius'])
        ->and($item['cssVars']['dark'])->toBe(['background' => 'var(--neutral-900)', 'primary' => 'var(--neutral-0)']);
});

test('a preset is served as a theme', function () {
    expect(build('base', 'theme-ocean'))->toMatchArray([
        'name' => 'theme-ocean',
        'type' => 'registry:theme',
        'registryDependencies' => ['@base/tokens'],
        'cssVars' => [
            'light' => ['primary' => 'var(--blue-600)', 'background' => 'var(--neutral-0)', 'radius' => '1rem'],
            'dark' => ['primary' => 'var(--neutral-0)', 'background' => 'var(--neutral-0)'],
        ],
    ]);
});

test('hooks and lib files with an item of their own become dependencies', function () {
    $path = writableRegistries().'/base';
    File::put("{$path}/items/use-media.json", '{"type":"registry:hook"}');
    File::put("{$path}/items/media.json", '{"type":"registry:lib"}');

    expect(build('base', 'card'))
        ->files->toHaveCount(1)
        ->registryDependencies->toBe(['@base/tokens', '@base/button', '@base/use-media'])
        ->and(build('base', 'use-media'))
        ->type->toBe('registry:hook')
        ->registryDependencies->toBe(['@base/tokens', '@base/media'])
        ->files->toHaveCount(1)
        ->files->{0}->toMatchArray(['path' => 'registry/base/hooks/use-media.ts', 'type' => 'registry:hook'])
        ->and(build('base', 'media'))
        ->dependencies->toBe(['es-toolkit'])
        ->files->{0}->toMatchArray(['path' => 'registry/base/lib/media.ts', 'type' => 'registry:lib']);
});

test('stylesheet rules are shipped with the packages they load', function () {
    $path = writableRegistries().'/base';
    $rules = '"css":{"@import \\"tw-animate-css\\"":{},"@plugin \\"@tailwindcss/forms\\"":{},"@import url(\\"https://example.com/a.css\\")":{},"@layer base":{"body":{"@apply bg-background":{}}}}';
    File::put("{$path}/manifest.json", "{{$rules}}");
    File::put("{$path}/themes/ocean.json", '{"css":{"@import \\"@fontsource-variable/lora\\"":{}}}');
    $tokens = build('base', 'tokens');

    expect($tokens['dependencies'])->toBe(['tw-animate-css', '@tailwindcss/forms'])
        ->and(json_encode($tokens['css'], JSON_UNESCAPED_SLASHES))->toBe(str($rules)->after(':')->toString())
        ->and(build('base', 'theme-ocean')['dependencies'])->toBe(['@fontsource-variable/lora'])
        ->and(app(RegistrySchemas::class)->validateItem($tokens))->toBe([]);
});

test('npm dependencies of the tokens and of the presets are shipped', function () {
    $path = writableRegistries().'/base';

    foreach (['manifest.json' => '@fontsource-variable/inter', 'themes/ocean.json' => '@fontsource-variable/lora'] as $file => $font) {
        File::put("{$path}/{$file}", json_encode([...File::json("{$path}/{$file}"), 'dependencies' => [$font]]));
    }

    expect(build('base', 'tokens')['dependencies'])->toBe(['@fontsource-variable/inter'])
        ->and(build('base', 'theme-ocean')['dependencies'])->toBe(['@fontsource-variable/lora'])
        ->and(build('glass', 'tokens'))->not->toHaveKey('dependencies');
});

test('unknown items are null', function () {
    expect(build('base', 'nope'))->toBeNull()
        ->and(build('base', 'theme-nope'))->toBeNull();
});

test('the index lists every item without contents', function () {
    $index = app(ItemBuilder::class)->index(registry('base'));

    expect(array_column($index['items'], 'name'))->toBe(['tokens', 'theme-ocean', 'button', 'card'])
        ->and($index['items'][2]['files'])->toBe([['path' => 'registry/base/ui/button.tsx', 'type' => 'registry:ui']]);
});

test('documents match the shadcn schemas', function (string $registry) {
    $builder = app(ItemBuilder::class);
    $schemas = app(RegistrySchemas::class);

    expect($schemas->validateIndex($builder->index(registry($registry))))->toBe([]);

    foreach ($builder->names(registry($registry)) as $name) {
        expect($schemas->validateItem(build($registry, $name)))->toBe([]);
    }
})->with(['base', 'glass', 'bare']);

test('the schemas reject broken documents', function () {
    $item = build('base', 'button');

    expect(app(RegistrySchemas::class)->validateItem([...$item, 'type' => 'registry:nope']))->not->toBe([])
        ->and(app(RegistrySchemas::class)->validateItem([...$item, 'cssVars' => ['light' => ['a' => 1]]]))->toBe(['$.cssVars.light.a: must be of type string.'])
        ->and(app(RegistrySchemas::class)->validateIndex(['items' => [['name' => 'a']]]))->toContain('$.items[0]: is missing `type`.');
});
