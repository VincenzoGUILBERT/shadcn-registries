<?php

use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;

beforeEach(function () {
    $this->path = writableRegistries();
    // Forgery protection is only skipped by the framework in the testing environment.
    $this->withoutMiddleware(PreventRequestForgery::class);
    app()->detectEnvironment(fn () => 'local');
});

test('tokens are saved and the stylesheet compiled', function () {
    $this->from('/registries/base/tokens')
        ->put(route('tokens.update', 'base'), ['changes' => [['name' => 'radius', 'value' => '2rem']]])
        ->assertRedirect('/registries/base/tokens')
        ->assertSessionHasNoErrors();

    expect(file_get_contents("{$this->path}/base/tokens/semantic.json"))->toContain('"value": "2rem"')
        ->and(file_get_contents(config('registry.css_output')))->toContain('--radius: 2rem;');
});

test('invalid changes are reported on their index', function (string $registry, array $changes, string $error) {
    $this->put(route('tokens.update', $registry), ['changes' => $changes])->assertSessionHasErrors($error);
})->with([
    'no change' => ['base', [], 'changes'],
    'no name' => ['base', [['value' => 'a']], 'changes.0.name'],
    'wrong shape' => ['base', [['name' => 'radius', 'value' => '1rem'], ['name' => 'background', 'light' => 'a']], 'changes.1'],
    'inherited token' => ['glass', [['name' => 'radius', 'value' => '1rem']], 'changes.0'],
]);

test('the route does not exist outside the local environment', function () {
    app()->detectEnvironment(fn () => 'production');

    $this->put(route('tokens.update', 'base'), ['changes' => [['name' => 'radius', 'value' => '2rem']]])->assertNotFound();

    expect(file_get_contents("{$this->path}/base/tokens/semantic.json"))->not->toContain('2rem');
});
