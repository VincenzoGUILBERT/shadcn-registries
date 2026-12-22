<?php

declare(strict_types=1);

namespace App\Studio\Anthropic;

use stdClass;

/**
 * Rebuilds a message from the events of its stream.
 */
final class MessageAccumulator
{
    private string $model = '';

    private ?string $stopReason = null;

    private ?string $refusal = null;

    private bool $isComplete = false;

    /** @var array<string, mixed> */
    private array $usage = [];

    /** @var array<int, array<string, mixed>> */
    private array $blocks = [];

    /** @var array<int, string> streamed inputs of the tool calls, keyed by block index */
    private array $inputs = [];

    /**
     * @param  array<string, mixed>  $event
     */
    public function add(array $event): void
    {
        $index = (int) ($event['index'] ?? 0);

        switch ($event['type'] ?? null) {
            case 'message_start':
                $this->model = (string) ($event['message']['model'] ?? '');
                $this->usage = (array) ($event['message']['usage'] ?? []);
                break;

            case 'content_block_start':
                $this->blocks[$index] = (array) $event['content_block'];

                if ($this->blocks[$index]['type'] === 'tool_use') {
                    $this->inputs[$index] = '';
                }
                break;

            case 'content_block_delta':
                $this->applyDelta($index, (array) $event['delta']);
                break;

            case 'message_delta':
                $delta = (array) ($event['delta'] ?? []);
                $this->stopReason = $delta['stop_reason'] ?? $this->stopReason;
                $this->refusal = $delta['stop_details']['category'] ?? $this->refusal;
                $this->usage = [...$this->usage, ...array_filter((array) ($event['usage'] ?? []), static fn (mixed $value): bool => $value !== null)];
                break;

            case 'message_stop':
                $this->isComplete = true;
                break;
        }
    }

    public function message(): Message
    {
        if (! $this->isComplete || $this->stopReason === null) {
            throw new AnthropicException('The connection to the Claude API was lost before the answer was complete.', 'connection_error');
        }

        ksort($this->blocks);
        $calls = [];

        foreach ($this->inputs as $index => $raw) {
            $input = $raw === '' ? [] : json_decode($raw, true);
            $isObject = is_array($input) && ($input === [] || ! array_is_list($input));

            // Decoded as objects so that `{}` is sent back as `{}`, not as `[]`.
            $this->blocks[$index]['input'] = $isObject && $raw !== '' ? json_decode($raw) : new stdClass;
            $calls[] = new ToolCall(
                (string) $this->blocks[$index]['id'],
                (string) $this->blocks[$index]['name'],
                $isObject ? $input : null,
                $raw,
            );
        }

        return new Message(
            $this->model,
            array_values($this->blocks),
            $calls,
            $this->stopReason,
            Usage::fromApi($this->usage),
            $this->refusal,
        );
    }

    /**
     * @param  array<string, mixed>  $delta
     */
    private function applyDelta(int $index, array $delta): void
    {
        match ($delta['type'] ?? null) {
            'text_delta' => $this->append($index, 'text', $delta['text']),
            'thinking_delta' => $this->append($index, 'thinking', $delta['thinking']),
            'signature_delta' => $this->blocks[$index]['signature'] = $delta['signature'],
            'input_json_delta' => $this->inputs[$index] = ($this->inputs[$index] ?? '').$delta['partial_json'],
            default => null,
        };
    }

    private function append(int $index, string $field, string $text): void
    {
        $this->blocks[$index][$field] = ($this->blocks[$index][$field] ?? '').$text;
    }
}
