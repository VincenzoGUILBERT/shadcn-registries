<?php

test('an item is served to any origin', function () {
    $this->get('/r/base/button.json')
        ->assertOk()
        ->assertHeader('Access-Control-Allow-Origin', '*')
        ->assertHeader('Content-Type', 'application/json')
        ->assertHeader('Cache-Control', 'max-age=300, must-revalidate, public')
        ->assertHeaderMissing('Set-Cookie')
        ->assertJsonPath('name', 'button')
        ->assertJsonPath('files.0.path', 'registry/base/ui/button.tsx');
});

test('the index is served', function () {
    $this->get('/r/glass/registry.json')->assertOk()->assertJsonPath('name', 'glass')->assertJsonCount(2, 'items');
});

test('an empty set of variables is an object', function () {
    expect($this->get('/r/bare/tokens.json')->assertOk()->getContent())->toContain('"cssVars":{}');
});

test('unchanged documents are not sent again', function () {
    $etag = $this->get('/r/base/button.json')->headers->get('ETag');

    $this->get('/r/base/button.json', ['If-None-Match' => $etag])->assertStatus(304);
});

test('responses are always revalidated locally', function () {
    app()->detectEnvironment(fn () => 'local');

    $this->get('/r/base/button.json')->assertHeader('Cache-Control', 'max-age=0, must-revalidate, public');
});

test('unknown documents are a JSON 404', function (string $url, string $message) {
    $this->get($url)
        ->assertNotFound()
        ->assertHeader('Access-Control-Allow-Origin', '*')
        ->assertJsonPath('message', $message);
})->with([
    ['/r/base/nope.json', 'Item @base/nope does not exist.'],
    ['/r/nope/registry.json', 'Registry nope does not exist.'],
    ['/r/_drafts/draft.json', 'Registry _drafts does not exist.'],
]);
