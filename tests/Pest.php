<?php

use App\Registry\Data\Registry;
use App\Registry\Lint\LintScope;
use App\Registry\Lint\LintViolation;
use App\Registry\Lint\SourceLinter;
use App\Registry\RegistryRepository;
use App\Registry\Source\SourceFile;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

pest()->extend(TestCase::class)
    ->beforeEach(fn () => useRegistries(base_path('tests/Fixtures/registry')))
    ->in('Feature');

pest()->in('Unit');

/**
 * Points the application to a directory of registries.
 */
function useRegistries(string $path): void
{
    config([
        'registry.path' => $path,
        'registry.lint.cache_store' => 'array',
        'registry.lint.app_paths' => [],
        'registry.lint.app_stylesheets' => [],
    ]);
}

/**
 * Copies the fixtures so that a test can write to them, and returns their path.
 */
function writableRegistries(): string
{
    $path = storage_path('framework/testing/registry-'.uniqid());
    File::copyDirectory(base_path('tests/Fixtures/registry'), "{$path}/registry");
    useRegistries("{$path}/registry");
    config(['registry.css_output' => "{$path}/registry.css", 'registry.export_path' => "{$path}/r"]);

    test()->beforeApplicationDestroyedCallback(fn () => File::deleteDirectory($path));

    return "{$path}/registry";
}

function registry(string $name): Registry
{
    return app(RegistryRepository::class)->find($name) ?? throw new RuntimeException("Unknown registry {$name}.");
}

/**
 * Lints a source as if it belonged to the fixture registry `base`.
 *
 * @return list<LintViolation>
 */
function lintSource(string $source, string $path = 'source.tsx'): array
{
    $scope = new LintScope(
        app(RegistryRepository::class)->visibleTokens(registry('base')),
        [...config('registry.lint.runtime_variables'), ...config('registry.lint.tailwind_variables')],
        ['base'],
    );

    return app(SourceLinter::class)->lint(new SourceFile(base_path($path), $source), $scope);
}

/**
 * @param  list<LintViolation>  $violations
 * @return list<string>
 */
function rules(array $violations): array
{
    return array_values(array_unique(array_column($violations, 'rule')));
}
