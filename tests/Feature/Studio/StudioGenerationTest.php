<?php

use App\Studio\Anthropic\AnthropicException;
use App\Studio\DraftLock;
use App\Studio\DraftRepository;
use App\Studio\DraftStatus;
use App\Studio\Exceptions\GenerationStopped;
use Illuminate\Support\Facades\Process;
use Tests\Feature\Studio\FakeAnthropicClient as Claude;

require_once __DIR__.'/StudioHelpers.php';

beforeEach(fn () => useStudio());

function sendMessage(string $draft, string $text = 'A stat tile'): string
{
    return test()->post(route('studio.message', $draft), ['text' => $text])->assertOk()->streamedContent();
}

test('writes the three files, validates them and remembers everything', function () {
    $draft = createDraft();
    $claude = fakeClaude(
        Claude::answer('I will build a stat tile.', componentFiles($draft)),
        Claude::answer('', ['validate' => []]),
        Claude::answer('Done.'),
    );

    $stream = sendMessage($draft->id);
    $draft = reloaded($draft);

    expect($draft->status)->toBe(DraftStatus::Ready)
        ->and(array_keys($draft->contents()))->toBe($draft->files())
        ->and($draft->report->lint->violations)->toBe([])
        ->and(array_column($draft->entries, 'type'))->toBe(['user', 'assistant', 'tool', 'tool', 'tool', 'tool', 'assistant', 'validation'])
        ->and($draft->entries[2]['text'])->toBe('Writing ui/glass-stat.tsx')
        ->and($draft->usage->toArray())->toBe(['input' => 30, 'output' => 300, 'cacheRead' => 15, 'cacheWrite' => 0])
        ->and($claude->requests)->toHaveCount(3)
        ->and($stream)
        ->toContain("event: text\ndata: {\"text\":\"I will build a stat tile.\"}\n\n")
        ->toContain("event: activity\ndata: {\"label\":\"Writing demos/glass-stat.tsx\"}\n\n")
        ->toContain("event: draft\ndata: {\"draft\":{")
        ->toEndWith("event: done\ndata: {}\n\n");
});

test('shape of a request', function () {
    $draft = createDraft();
    $claude = fakeClaude(Claude::answer('Which size?'));

    sendMessage($draft->id);
    ['body' => $body, 'betas' => $betas] = $claude->requests[0];

    expect(array_keys($body))->toBe(['model', 'thinking', 'fallbacks', 'max_tokens', 'output_config', 'cache_control', 'tools', 'system', 'messages'])
        ->and($body['model'])->toBe('claude-opus-5-6')
        ->and($body['thinking'])->toBe(['type' => 'adaptive', 'display' => 'updates'])
        ->and($body['fallbacks'])->toBe('default')
        ->and($body['max_tokens'])->toBe(128_000)
        ->and($body['output_config'])->toBe(['effort' => 'medium'])
        ->and($body['system'][0]['cache_control'])->toBe(['type' => 'ephemeral', 'ttl' => '1h'])
        ->and(array_column($body['tools'], 'name'))->toBe(['list_components', 'list_tokens', 'read_file', 'validate', 'write_file'])
        ->and(array_unique(array_column($body['tools'], 'eager_input_streaming')))->toBe([true])
        ->and($betas)->toBe(['server-side-fallback-2026-07-01', 'thinking-display-updates-2026-08-18'])
        ->and($body['system'][0]['text'])
        ->toContain('- `background` color [utility]')
        ->toContain('`@/registry/base/ui/button` { Button }: Triggers an action.')
        ->toContain("from '@/registry/_drafts/<draft id>/ui/button'")
        ->not->toMatch('/{{ [a-z]+ }}/')
        ->and($body['messages'][0]['content'][0]['text'])
        ->toContain("Draft id: `{$draft->id}`")
        ->toContain('Target registry: `glass`')
        ->toEndWith('A stat tile');
});

test('haiku gets neither fallbacks nor updates', function () {
    $claude = fakeClaude(Claude::answer('Hello.'));
    sendMessage(createDraft(model: 'claude-haiku-5-5')->id);

    expect($claude->requests[0]['betas'])->toBe([])
        ->and($claude->requests[0]['body'])->not->toHaveKey('fallbacks')
        ->and($claude->requests[0]['body']['thinking'])->toBe(['type' => 'adaptive']);
});

test('the conversation only grows, tool results included', function () {
    $draft = createDraft();
    $claude = fakeClaude(
        Claude::answer('', ['list_components' => [], 'read_file' => ['path' => 'base/ui/button.tsx']]),
        Claude::answer('What colour?'),
        Claude::answer('Blue it is.'),
    );

    sendMessage($draft->id);
    sendMessage($draft->id, 'Blue');
    [$first, $second, $third] = array_map(fn (array $request) => $request['body'], $claude->requests);

    expect(array_slice($second['messages'], 0, 1))->toBe($first['messages'])
        ->and(array_slice($third['messages'], 0, 3))->toBe($second['messages'])
        ->and($third['system'])->toBe($first['system'])
        ->and($third['tools'])->toBe($first['tools'])
        ->and(array_column($third['messages'], 'role'))->toBe(['user', 'assistant', 'user', 'assistant', 'user'])
        ->and($second['messages'][1]['content'][0])->toBe(['type' => 'thinking', 'thinking' => '', 'signature' => 'sig'])
        ->and(array_column($second['messages'][2]['content'], 'type'))->toBe(['tool_result', 'tool_result'])
        ->and($second['messages'][2]['content'][1]['content'])->toContain('buttonVariants')
        ->and($third['messages'][4]['content'][0]['text'])->toBe('Blue')
        // An empty input stays an object.
        ->and(file_get_contents("{$draft->path}/conversation.json"))->toContain('"input": {}');
});

test('files edited by hand are sent again', function () {
    $draft = createDraft();
    $claude = fakeClaude(Claude::answer('', componentFiles($draft)), Claude::answer('Done.'), Claude::answer('Seen.'));

    sendMessage($draft->id);
    file_put_contents("{$draft->path}/ui/{$draft->item}.tsx", '// edited');
    sendMessage($draft->id, 'Go on');

    expect($claude->requests[2]['body']['messages'][4]['content'][0]['text'])->toContain('// edited')->toEndWith('Go on');
});

test('violations are sent back until they are fixed', function () {
    $draft = createDraft();
    $claude = fakeClaude(
        Claude::answer('', componentFiles($draft, 'bg-blue-500')),
        Claude::answer('Done.'),
        Claude::answer('', ['write_file' => componentFiles($draft)['write_file#1']]),
        Claude::answer('Fixed.'),
    );

    sendMessage($draft->id);
    $draft = reloaded($draft);
    $validations = array_values(array_filter($draft->entries, fn (array $entry) => $entry['type'] === 'validation'));

    expect($draft->status)->toBe(DraftStatus::Ready)
        ->and(array_column($validations, 'passed'))->toBe([false, true])
        ->and(array_column($validations, 'round'))->toBe([0, 1])
        ->and($claude->requests[2]['body']['messages'][4]['content'][0]['text'])
        ->toContain('FAILED: 1 lint errors')
        ->toContain('ui/glass-stat.tsx:4:')
        ->toContain('bg-blue-500');
});

test('type errors are sent back too', function () {
    $draft = createDraft();
    Process::fake(['*' => Process::sequence()
        ->push(Process::result("{$draft->path}/ui/{$draft->item}.tsx(4,3): error TS2322: Type 'x' is not assignable.\n  Details.\n", exitCode: 2))
        ->push(Process::result('')),
    ]);
    $claude = fakeClaude(
        Claude::answer('', componentFiles($draft)),
        Claude::answer('Done.'),
        Claude::answer('', ['write_file' => componentFiles($draft, 'bg-primary')['write_file#1']]),
        Claude::answer('Fixed.'),
    );

    sendMessage($draft->id);

    expect(reloaded($draft)->status)->toBe(DraftStatus::Ready)
        ->and($claude->requests[2]['body']['messages'][4]['content'][0]['text'])
        ->toContain("ui/glass-stat.tsx:4:3 TS2322: Type 'x' is not assignable.\n  Details.");
});

test('repairs are limited', function () {
    config(['studio.max_repairs' => 1]);
    $draft = createDraft();
    $claude = fakeClaude(
        Claude::answer('', componentFiles($draft, 'bg-blue-500')),
        Claude::answer('Done.'),
        Claude::answer('', componentFiles($draft, 'bg-red-500')),
        Claude::answer('Fixed.'),
    );

    sendMessage($draft->id);
    $draft = reloaded($draft);

    expect($claude->requests)->toHaveCount(4)
        ->and($draft->status)->toBe(DraftStatus::Failing)
        ->and($draft->report->lint->errorCount)->toBe(1)
        ->and(end($draft->entries)['text'])->toBe('Still failing after 1 automatic repair. The report lists what is left.');
});

test('requests are limited', function () {
    config(['studio.max_requests' => 1]);
    $draft = createDraft();
    $claude = fakeClaude(Claude::answer('', componentFiles($draft, 'bg-blue-500')));

    sendMessage($draft->id);

    expect($claude->requests)->toHaveCount(1)
        ->and(reloaded($draft)->status)->toBe(DraftStatus::Failing);
});

test('output tokens are limited', function () {
    config(['studio.max_output_tokens' => 5000]);
    $claude = fakeClaude(Claude::answer('', ['list_components' => []]), Claude::answer('Hello.'));
    sendMessage(createDraft()->id);

    expect(array_column(array_column($claude->requests, 'body'), 'max_tokens'))->toBe([5000, 4900]);
});

test('files outside the draft are refused', function (string $tool, array $input) {
    $draft = createDraft();
    $claude = fakeClaude(Claude::answer('', [$tool => $input]), Claude::answer('Sorry.'));

    sendMessage($draft->id);

    expect($claude->requests[1]['body']['messages'][2]['content'][0]['is_error'])->toBeTrue()
        ->and($draft->contents())->toBe([])
        ->and(glob("{$draft->path}/*"))->toHaveCount(2);
})->with([
    'parent' => ['write_file', ['path' => '../../base/ui/button.tsx', 'content' => 'x']],
    'nested parent' => ['write_file', ['path' => 'ui/../../../base/ui/button.tsx', 'content' => 'x']],
    'absolute' => ['write_file', ['path' => '/tmp/x.tsx', 'content' => 'x']],
    'other item' => ['write_file', ['path' => 'ui/other.tsx', 'content' => 'x']],
    'metadata' => ['write_file', ['path' => 'draft.json', 'content' => '{}']],
    'invalid JSON file' => ['write_file', ['path' => 'items/glass-stat.json', 'content' => '{']],
    'missing input' => ['write_file', ['path' => 'ui/glass-stat.tsx']],
    'read environment' => ['read_file', ['path' => '../../../../.env']],
    'read traversal' => ['read_file', ['path' => 'base/ui/../../../.env']],
    'read manifest' => ['read_file', ['path' => 'base/manifest.json']],
    'read another registry' => ['read_file', ['path' => 'bare/ui/data-widget.tsx']],
    'unknown filter' => ['list_tokens', ['tier' => 'primitive']],
]);

test('a malformed tool input is reported to Claude', function () {
    $draft = createDraft();
    $claude = fakeClaude(Claude::answer('', ['write_file' => '{"path": "ui/gl']), Claude::answer('Sorry.'));

    sendMessage($draft->id);
    $result = $claude->requests[1]['body']['messages'][2]['content'][0];

    expect($result['is_error'])->toBeTrue()
        ->and(json_decode($result['content'], true))->toBe(['INVALID_JSON' => '{"path": "ui/gl']);
});

test('an item JSON with a wrong shape is a violation, not a crash', function () {
    $draft = createDraft();
    $files = componentFiles($draft);
    $files['write_file#2']['content'] = '{"name": "other", "type": ["registry:ui"], "tokens": {"glass-stat-radius": {"type": ["radius"]}}, "controls": {}}';
    config(['studio.max_repairs' => 0]);
    fakeClaude(Claude::answer('', $files), Claude::answer('Done.'));

    sendMessage($draft->id);
    $draft = reloaded($draft);

    expect($draft->status)->toBe(DraftStatus::Failing)
        ->and(rules($draft->report->lint->violations))->toBe(['invalid-item']);
});

test('API errors end up in the conversation', function () {
    $draft = createDraft();
    fakeClaude(new AnthropicException('Rate limit reached.', 'rate_limit_error', 429));

    expect(sendMessage($draft->id))->toContain('Rate limit reached.')->toContain('event: done');

    $draft = reloaded($draft);
    expect($draft->status)->toBe(DraftStatus::Error)
        ->and(end($draft->entries))->toMatchArray(['type' => 'notice', 'level' => 'error', 'text' => 'Rate limit reached.']);
});

test('unusable answers are discarded', function (string $stopReason, string $message) {
    $draft = createDraft();
    fakeClaude(Claude::answer('Partial', componentFiles($draft), $stopReason));

    sendMessage($draft->id);
    $draft = reloaded($draft);

    expect($draft->status)->toBe(DraftStatus::Error)
        ->and($draft->contents())->toBe([])
        ->and(end($draft->entries)['text'])->toContain($message);
})->with([
    ['refusal', 'declined'],
    ['max_tokens', 'longer than allowed'],
    ['model_context_window_exceeded', 'too long'],
    ['schema_enforcement_failed', 'unexpectedly'],
]);

test('a declined request is forgotten', function () {
    $draft = createDraft();
    $claude = fakeClaude(Claude::answer('', [], 'refusal'), Claude::answer('Hello.'));

    sendMessage($draft->id, 'Declined');
    sendMessage($draft->id, 'Rephrased');

    expect($claude->requests[1]['body']['messages'])->toHaveCount(1)
        ->and($claude->requests[1]['body']['messages'][0]['content'][0]['text'])->toContain('Draft id')->toEndWith('Rephrased');
});

test('stopping keeps what was written', function () {
    $draft = createDraft();
    fakeClaude(Claude::answer('', componentFiles($draft)), new GenerationStopped);

    sendMessage($draft->id);
    $draft = reloaded($draft);

    expect($draft->status)->toBe(DraftStatus::Stopped)
        ->and($draft->contents())->toHaveCount(3);
});

test('one generation at a time', function () {
    $draft = createDraft();
    fakeClaude();
    $lock = DraftLock::acquire($draft);

    $this->post(route('studio.message', $draft->id), ['text' => 'Hello'])->assertConflict();
    $this->delete(route('studio.destroy', $draft->id))->assertConflict();

    $lock->release();
});

test('a generation whose process died is shown as stopped', function () {
    $draft = createDraft();
    $draft->status = DraftStatus::Generating;
    app(DraftRepository::class)->save($draft);

    expect(reloaded($draft)->status)->toBe(DraftStatus::Stopped);
});

test('a message needs a text and an API key', function () {
    $draft = createDraft();
    $claude = fakeClaude();

    $this->postJson(route('studio.message', $draft->id), [])->assertJsonValidationErrorFor('text');

    $claude->configured = false;
    $this->postJson(route('studio.message', $draft->id), ['text' => 'Hello'])->assertJsonValidationErrorFor('text');
});
