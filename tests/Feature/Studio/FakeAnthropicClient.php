<?php

namespace Tests\Feature\Studio;

use App\Studio\Anthropic\AnthropicClient;
use App\Studio\Anthropic\Message;
use App\Studio\Anthropic\MessageAccumulator;
use RuntimeException;
use Throwable;

/**
 * Answers with a script instead of calling the API, and records what it was asked.
 */
final class FakeAnthropicClient implements AnthropicClient
{
    /** @var list<array{body: array<string, mixed>, betas: list<string>}> */
    public array $requests = [];

    public bool $configured = true;

    /**
     * @param  list<list<array<string, mixed>>|Throwable>  $script  events of each answer
     */
    public function __construct(private array $script = []) {}

    public function isConfigured(): bool
    {
        return $this->configured;
    }

    public function stream(array $body, array $betas, callable $onEvent): Message
    {
        $this->requests[] = ['body' => json_decode(json_encode($body), true), 'betas' => $betas];
        $events = array_shift($this->script) ?? throw new RuntimeException('Unexpected request.');

        if ($events instanceof Throwable) {
            throw $events;
        }

        $message = new MessageAccumulator;

        foreach ($events as $event) {
            $message->add($event);
            $onEvent($event);
        }

        return $message->message();
    }

    /**
     * @param  array<string, array<string, mixed>>  $calls  inputs keyed by tool name, with an optional `#n` suffix
     * @return list<array<string, mixed>>
     */
    public static function answer(string $text = '', array $calls = [], ?string $stopReason = null): array
    {
        static $id = 0;

        $blocks = [[['type' => 'thinking', 'thinking' => '', 'signature' => ''], [['type' => 'signature_delta', 'signature' => 'sig']]]];

        if ($text !== '') {
            $blocks[] = [['type' => 'text', 'text' => ''], [['type' => 'text_delta', 'text' => $text]]];
        }

        foreach ($calls as $name => $input) {
            $deltas = array_map(
                static fn (string $part): array => ['type' => 'input_json_delta', 'partial_json' => $part],
                is_string($input) ? [$input] : ($input === [] ? [] : str_split(json_encode($input), 20)),
            );
            $blocks[] = [['type' => 'tool_use', 'id' => 'toolu_'.++$id, 'name' => explode('#', $name)[0], 'input' => []], $deltas];
        }

        $events = [['type' => 'message_start', 'message' => ['model' => 'claude-opus-5-6', 'usage' => ['input_tokens' => 10, 'cache_read_input_tokens' => 5, 'output_tokens' => 1]]]];

        foreach ($blocks as $index => [$block, $deltas]) {
            $events[] = ['type' => 'content_block_start', 'index' => $index, 'content_block' => $block];

            foreach ($deltas as $delta) {
                $events[] = ['type' => 'content_block_delta', 'index' => $index, 'delta' => $delta];
            }

            $events[] = ['type' => 'content_block_stop', 'index' => $index];
        }

        return [
            ...$events,
            ['type' => 'message_delta', 'delta' => ['stop_reason' => $stopReason ?? ($calls === [] ? 'end_turn' : 'tool_use')], 'usage' => ['output_tokens' => 100]],
            ['type' => 'message_stop'],
        ];
    }
}
