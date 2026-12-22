<?php

use App\Registry\Exceptions\InvalidTokenChange;
use App\Registry\Tokens\TokenWriter;

test('only the edited values change in the files', function () {
    $path = writableRegistries().'/base';
    $before = array_map(file_get_contents(...), $files = [
        "{$path}/tokens/primitive.json",
        "{$path}/tokens/semantic.json",
        "{$path}/items/button.json",
    ]);

    app(TokenWriter::class)->apply(registry('base'), [
        ['name' => 'neutral-0', 'value' => 'oklch(0.99 0 0)'],
        ['name' => 'background', 'light' => 'var(--blue-600)', 'dark' => 'var(--neutral-0)'],
        ['name' => 'button-radius', 'value' => 'calc(var(--radius) / 2)'],
    ]);

    expect(array_map(file_get_contents(...), $files))->toBe([
        str_replace('"oklch(1 0 0)"', '"oklch(0.99 0 0)"', $before[0]),
        str_replace(
            "\"light\": \"var(--neutral-0)\",\n            \"dark\": \"var(--neutral-900)\"",
            "\"light\": \"var(--blue-600)\",\n            \"dark\": \"var(--neutral-0)\"",
            $before[1],
        ),
        str_replace('"var(--radius-md)"', '"calc(var(--radius) / 2)"', $before[2]),
    ])->and(registry('base')->allTokens()[0]->value)->toBe('oklch(0.99 0 0)');
});

test('invalid changes are refused and nothing is written', function (array $change, string $message) {
    $path = writableRegistries().'/base/tokens/primitive.json';
    $before = file_get_contents($path);

    expect(fn () => app(TokenWriter::class)->apply(registry('base'), [['name' => 'neutral-0', 'value' => 'red'], $change]))
        ->toThrow(InvalidTokenChange::class, $message)
        ->and(file_get_contents($path))->toBe($before);
})->with([
    'unknown token' => [['name' => 'nope', 'value' => 'a'], 'not declared by @base'],
    'value on a mode dependent token' => [['name' => 'background', 'value' => 'a'], 'provide `light` and `dark`'],
    'single mode' => [['name' => 'background', 'light' => 'a'], 'provide `light` and `dark`'],
    'modes on a mode independent token' => [['name' => 'radius', 'light' => 'a', 'dark' => 'b'], 'provide `value` only'],
    'CSS injection' => [['name' => 'radius', 'value' => '1rem; } body { color: red'], 'not a valid CSS value'],
    'empty value' => [['name' => 'radius', 'value' => ' '], 'not a valid CSS value'],
]);
