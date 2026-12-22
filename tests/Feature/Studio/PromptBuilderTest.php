<?php

use App\Registry\Lint\LintScope;
use App\Registry\RegistryRepository;
use App\Studio\PromptBuilder;
use Illuminate\Support\Facades\File;

/**
 * Tokens a text tells authors to use and that do not exist: `var(--x)`, `(--x)`, `bg-x`, `syntax-*`.
 *
 * @return list<string>
 */
function unknownTokensIn(string $text, string $registry): array
{
    $tokens = app(RegistryRepository::class)->visibleTokens(registry($registry));
    $scope = new LintScope($tokens, [...config('registry.lint.runtime_variables'), ...config('registry.lint.tailwind_variables')]);
    $placeholders = ['x', 'token', 'name'];
    $keywords = ['xs', 'sm', 'black', 'white', 'transparent', 't', 'width'];

    preg_match_all('/(?:var\(|[-:\[]\((?:[a-z-]+:)?|`)--([\w-]+)(?![\w…<*-])/', $text, $variables);
    preg_match_all('/(?<![\w-])(?:bg|text|border|ring|fill)-([a-z][a-z-]*[a-z]|[a-z])(?![\w(\[-])/', $text, $utilities);
    preg_match_all('/`([a-z-]+-)\*`/', $text, $families);

    return array_values(array_unique([
        ...array_filter($variables[1], fn (string $name): bool => ! in_array($name, $placeholders, true) && ! $scope->knows($name)),
        ...array_filter($utilities[1], fn (string $name): bool => ! in_array($name, $keywords, true) && $tokens->resolve("color-{$name}") === null),
        ...array_filter($families[1], fn (string $prefix): bool => ! array_any(array_keys($tokens->all()), fn (string $name): bool => str_starts_with($name, $prefix))),
    ]));
}

test('the prompt only names tokens of the target registry', function () {
    useRegistries(resource_path('js/registry'));

    // The example declares tokens of its own.
    [$guidance, $example] = explode("\n# A finished component\n", app(PromptBuilder::class)->system(registry('base')));

    expect($example)->not->toBeEmpty()
        ->and(unknownTokensIn($guidance, 'base'))->toBe([]);
});

test('the authoring guides only name existing tokens', function (string $guide) {
    useRegistries(resource_path('js/registry'));

    expect(unknownTokensIn(File::get(base_path("docs/{$guide}.md")), 'base'))->toBe([]);
})->with(['token-conventions', 'authoring-components']);

test('the check finds unknown tokens', function () {
    expect(unknownTokensIn('`bg-primary hover:bg-nope/50 text-(length:--nada) z-(--z-popover)`, `var(--zilch)`, `nil-*`', 'base'))
        ->toBe(['nada', 'zilch', 'nope', 'nil-']);
});

test('the prompt follows the registry and the documentation', function () {
    $path = writableRegistries().'/base';
    $json = File::json("{$path}/tokens/semantic.json");
    $json['tokens']['brand'] = ['type' => 'color', 'value' => 'var(--blue-600)', 'description' => 'Added later.'];
    File::put("{$path}/tokens/semantic.json", json_encode($json));

    expect(app(PromptBuilder::class)->system(registry('glass')))
        ->toContain('- `brand` color [utility]: Added later.')
        ->toContain('- `@/registry/base/ui/card` { Card }')
        ->toContain(trim(File::get(base_path('docs/token-conventions.md'))))
        ->not->toMatch('/\{\{ \w+ \}\}/');
});
