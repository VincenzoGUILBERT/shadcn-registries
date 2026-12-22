<?php

declare(strict_types=1);

namespace App\Studio\Anthropic;

/**
 * An assistant message assembled from its stream.
 */
final readonly class Message
{
    /**
     * @param  list<array<string, mixed>>  $content  blocks as received, to be sent back unchanged
     * @param  list<ToolCall>  $toolCalls
     * @param  string|null  $refusal  category of a refusal, when the API names one
     */
    public function __construct(
        public string $model,
        public array $content,
        public array $toolCalls,
        public string $stopReason,
        public Usage $usage,
        public ?string $refusal = null,
    ) {}

    /**
     * Content to append to the conversation.
     *
     * After a fallback in the middle of the output, thinking and tool calls of the model that
     * declined are left out while the `fallback` block keeps its position.
     *
     * @return list<array<string, mixed>>
     */
    public function replayableContent(): array
    {
        $boundary = $this->lastFallback();

        return array_values(array_filter(
            $this->content,
            static fn (array $block, int $index): bool => $index >= $boundary || in_array($block['type'], ['text', 'fallback'], true),
            ARRAY_FILTER_USE_BOTH,
        ));
    }

    /**
     * @return list<ToolCall> calls present in the replayable content
     */
    public function runnableToolCalls(): array
    {
        $ids = array_column(array_filter(
            $this->replayableContent(),
            static fn (array $block): bool => $block['type'] === 'tool_use',
        ), 'id');

        return array_values(array_filter(
            $this->toolCalls,
            static fn (ToolCall $call): bool => in_array($call->id, $ids, true),
        ));
    }

    private function lastFallback(): int
    {
        $positions = array_keys(array_filter($this->content, static fn (array $block): bool => $block['type'] === 'fallback'));

        return $positions === [] ? 0 : max($positions);
    }
}
