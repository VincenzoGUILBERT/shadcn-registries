<?php

use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Registry\Exceptions\InvalidRegistryFile;
use App\Registry\RegistryRepository;

test('registries are discovered, extended ones first', function () {
    expect(array_keys(app(RegistryRepository::class)->all()))->toBe(['bare', 'base', 'glass']);
});

test('a registry without manifest gets defaults', function () {
    $registry = registry('bare');

    expect($registry->namespace)->toBe('@bare')
        ->and($registry->title)->toBe('Bare')
        ->and($registry->extends)->toBe([])
        ->and($registry->prefix)->toBe('')
        ->and($registry->tokens)->toBe([]);
});

test('a component without metadata gets defaults', function () {
    $item = registry('bare')->items['data-widget'];

    expect($item->title)->toBe('Data Widget')
        ->and($item->type)->toBe('registry:ui')
        ->and($item->category)->toBe('uncategorized')
        ->and($item->files)->toBe([['path' => 'ui/data-widget.tsx', 'type' => 'registry:ui']])
        ->and($item->tokens)->toBe([]);
});

test('tokens of every tier are loaded', function () {
    $tokens = array_column(registry('base')->allTokens(), null, 'name');

    expect($tokens['neutral-0']->tier)->toBe(TokenTier::Primitive)
        ->and($tokens['background']->tier)->toBe(TokenTier::Semantic)
        ->and($tokens['background']->group)->toBe('surface')
        ->and($tokens['button-radius']->tier)->toBe(TokenTier::Component)
        ->and($tokens['button-radius']->item)->toBe('button');
});

test('the theme variable follows the declaration', function (string $token, ?string $theme) {
    expect(app(RegistryRepository::class)->allTokens()->resolve($token)?->theme)->toBe($theme);
})->with([
    'semantic colour' => ['background', '--color-background'],
    'opted out colour' => ['shade', null],
    'theme variable' => ['radius-md', '--radius-md'],
    'explicit mapping' => ['elevation', '--shadow-raised'],
    'other type' => ['duration-fast', null],
    'primitive colour' => ['neutral-0', null],
    'component colour' => ['button-border', null],
]);

test('a registry sees the tokens it extends', function () {
    $repository = app(RegistryRepository::class);
    $names = fn (string $registry): array => array_map(fn (Token $token): string => $token->name, array_values($repository->visibleTokens(registry($registry))->all()));

    expect($names('glass'))->toContain('background', 'glass-tint', 'glass-card-surface')
        ->and($names('base'))->not->toContain('glass-tint');
});

test('circular extensions do not loop', function () {
    $path = writableRegistries();
    file_put_contents("{$path}/base/manifest.json", '{"extends":["glass"]}');

    expect(array_keys(app(RegistryRepository::class)->all()))->toEqualCanonicalizing(['bare', 'base', 'glass']);
});

test('malformed JSON names the file', function () {
    $path = writableRegistries();
    file_put_contents("{$path}/base/manifest.json", '{');

    app(RegistryRepository::class)->all();
})->throws(InvalidRegistryFile::class, 'base/manifest.json');
