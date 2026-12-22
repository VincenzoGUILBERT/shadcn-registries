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

test('a token is converted between a single value and modes', function () {
    $file = writableRegistries().'/base/tokens/semantic.json';
    $before = file_get_contents($file);
    $apply = fn (array ...$changes) => app(TokenWriter::class)->apply(registry('base'), $changes);

    $apply(
        ['name' => 'radius', 'light' => '1rem', 'dark' => '2rem'],
        ['name' => 'shade', 'light' => 'var(--primary)', 'dark' => 'var(--background)'],
        ['name' => 'background', 'value' => 'var(--neutral-0)'],
    );

    expect(file_get_contents($file))->toBe(strtr($before, [
        '"radius": { "type": "radius", "value": "0.5rem" }' => '"radius": { "type": "radius", "light": "1rem", "dark": "2rem" }',
        '"value": "color-mix(in oklch, var(--primary) 10%, transparent)"' => "\"light\": \"var(--primary)\",\n            \"dark\": \"var(--background)\"",
        "\"light\": \"var(--neutral-0)\",\n            \"dark\": \"var(--neutral-900)\"" => '"value": "var(--neutral-0)"',
    ]));

    $apply(
        ['name' => 'radius', 'value' => '0.5rem'],
        ['name' => 'shade', 'value' => 'color-mix(in oklch, var(--primary) 10%, transparent)'],
        ['name' => 'background', 'light' => 'var(--neutral-0)', 'dark' => 'var(--neutral-900)'],
    );

    expect(file_get_contents($file))->toBe($before);
});

test('modes are converted whatever their position', function () {
    $file = writableRegistries().'/base/tokens/semantic.json';
    file_put_contents($file, '{"tokens":{"a":{"dark":"1","type":"other","light":"2","group":"g"}}}');

    app(TokenWriter::class)->apply(registry('base'), [['name' => 'a', 'value' => '3']]);

    expect(file_get_contents($file))->toBe('{"tokens":{"a":{"value": "3","type":"other","group":"g"}}}');
});

test('invalid changes are refused and nothing is written', function (array $change, string $message) {
    $path = writableRegistries().'/base/tokens/primitive.json';
    $before = file_get_contents($path);

    expect(fn () => app(TokenWriter::class)->apply(registry('base'), [['name' => 'neutral-0', 'value' => 'red'], $change]))
        ->toThrow(InvalidTokenChange::class, $message)
        ->and(file_get_contents($path))->toBe($before);
})->with([
    'unknown token' => [['name' => 'nope', 'value' => 'a'], 'not declared by @base'],
    'no value' => [['name' => 'background'], 'both `light` and `dark`'],
    'single mode' => [['name' => 'background', 'light' => 'a'], 'both `light` and `dark`'],
    'value and modes' => [['name' => 'background', 'value' => 'a', 'light' => 'a', 'dark' => 'a'], 'both `light` and `dark`'],
    'modes on a primitive' => [['name' => 'blue-600', 'light' => 'a', 'dark' => 'b'], 'provide `value` only'],
    'modes on a theme variable' => [['name' => 'radius-md', 'light' => 'a', 'dark' => 'b'], 'provide `value` only'],
    'CSS injection' => [['name' => 'radius', 'value' => '1rem; } body { color: red'], 'not a valid CSS value'],
    'empty value' => [['name' => 'radius', 'value' => ' '], 'not a valid CSS value'],
]);
