<?php

use App\Studio\Anthropic\AnthropicClient;
use App\Studio\Anthropic\AnthropicException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;
use Tests\Feature\Studio\FakeAnthropicClient;

beforeEach(function () {
    config(['studio.anthropic.key' => 'test-key', 'studio.anthropic.base_url' => 'https://api.anthropic.com']);
    Http::preventStrayRequests();
    Sleep::fake();
});

/**
 * @param  list<array<string, mixed>>  $events
 */
function sse(array $events): string
{
    return implode('', array_map(
        fn (array $event) => "event: {$event['type']}\r\ndata: ".json_encode($event)."\r\n\r\n",
        $events,
    ));
}

test('streams a message', function () {
    Http::fake(['*' => Http::response(sse([
        ['type' => 'ping'],
        ...FakeAnthropicClient::answer('Héllo.', ['write_file' => ['path' => 'ui/x.tsx', 'content' => 'é']]),
    ]))]);
    $types = [];

    $message = app(AnthropicClient::class)->stream(
        ['model' => 'claude-opus-5-6', 'messages' => [['role' => 'user', 'content' => 'Hi']]],
        ['one', 'two'],
        function (array $event) use (&$types) {
            $types[] = $event['type'];
        },
    );

    expect($message->stopReason)->toBe('tool_use')
        ->and($message->content[1])->toBe(['type' => 'text', 'text' => 'Héllo.'])
        ->and($message->toolCalls[0]->input)->toBe(['path' => 'ui/x.tsx', 'content' => 'é'])
        ->and($message->usage->toArray())->toBe(['input' => 10, 'output' => 100, 'cacheRead' => 5, 'cacheWrite' => 0])
        ->and($types[0])->toBe('ping');

    Http::assertSent(fn (Request $request) => $request->url() === 'https://api.anthropic.com/v1/messages'
        && $request->hasHeader('x-api-key', 'test-key')
        && $request->hasHeader('anthropic-version', '2026-10-21')
        && $request->hasHeader('anthropic-beta', 'one,two')
        && $request['stream'] === true);
});

test('retries what can succeed later', function () {
    Http::fakeSequence()
        ->push(['type' => 'error', 'error' => ['type' => 'overloaded_error', 'message' => 'Overloaded']], 529)
        ->push(['type' => 'error', 'error' => ['type' => 'rate_limit_error', 'message' => 'Slow down']], 429, ['retry-after' => '3'])
        ->push(sse(FakeAnthropicClient::answer('Hello.')));

    app(AnthropicClient::class)->stream([], [], fn () => null);

    Sleep::assertSequence([Sleep::for(500)->milliseconds(), Sleep::for(3000)->milliseconds()]);
});

test('errors', function (int $status, string $type, string $message, int $requests) {
    Http::fake(['*' => Http::response(['type' => 'error', 'error' => ['type' => $type, 'message' => 'Details']], $status, ['request-id' => 'req_1'])]);

    expect(fn () => app(AnthropicClient::class)->stream([], [], fn () => null))
        ->toThrow(fn (AnthropicException $exception) => expect($exception->getMessage())->toContain($message)
            ->and($exception->status)->toBe($status)
            ->and($exception->requestId)->toBe('req_1'));

    Http::assertSentCount($requests);
})->with([
    [401, 'authentication_error', 'ANTHROPIC_API_KEY', 1],
    [400, 'invalid_request_error', 'Details', 1],
    [404, 'not_found_error', 'not available', 1],
    [429, 'rate_limit_error', 'Rate limit', 3],
    [529, 'overloaded_error', 'overloaded', 3],
]);

test('errors in the middle of a stream', function () {
    Http::fake(['*' => Http::response(sse([
        FakeAnthropicClient::answer('Hello.')[0],
        ['type' => 'error', 'error' => ['type' => 'overloaded_error', 'message' => 'Overloaded']],
    ]))]);

    app(AnthropicClient::class)->stream([], [], fn () => null);
})->throws(AnthropicException::class, 'overloaded');

test('a truncated stream is an error', function () {
    Http::fake(['*' => Http::response(sse(array_slice(FakeAnthropicClient::answer('Hello.'), 0, -1)))]);

    app(AnthropicClient::class)->stream([], [], fn () => null);
})->throws(AnthropicException::class, 'lost before');

test('after a fallback, only what can be replayed is kept', function () {
    $events = FakeAnthropicClient::answer('', ['validate' => []]);
    $blocks = [
        ['type' => 'thinking', 'thinking' => '', 'signature' => 'a'],
        ['type' => 'text', 'text' => 'Partial'],
        ['type' => 'tool_use', 'id' => 'dropped', 'name' => 'validate', 'input' => []],
        ['type' => 'fallback', 'from' => ['model' => 'claude-opus-5-6'], 'to' => ['model' => 'claude-opus-4-8']],
        ['type' => 'thinking', 'thinking' => '', 'signature' => 'b'],
        ['type' => 'tool_use', 'id' => 'kept', 'name' => 'validate', 'input' => []],
    ];
    Http::fake(['*' => Http::response(sse([
        $events[0],
        ...array_map(fn (array $block, int $index) => ['type' => 'content_block_start', 'index' => $index, 'content_block' => $block], $blocks, array_keys($blocks)),
        ...array_slice($events, -2),
    ]))]);

    $message = app(AnthropicClient::class)->stream([], [], fn () => null);

    expect(array_column($message->replayableContent(), 'type'))->toBe(['text', 'fallback', 'thinking', 'tool_use'])
        ->and(array_column($message->runnableToolCalls(), 'id'))->toBe(['kept']);
});
