<?php

declare(strict_types=1);

namespace App\Studio;

use App\Studio\Anthropic\Message;
use stdClass;

/**
 * What Claude has been sent and has answered.
 *
 * Append-only: the API rejects thinking blocks sent back after a change to the system prompt, to
 * the tools or to an earlier message. The first two are therefore frozen with the conversation.
 */
final class Conversation
{
    /**
     * @param  list<array<string, mixed>>  $tools
     * @param  list<array<string, mixed>|stdClass>  $messages
     * @param  string|null  $knownFiles  fingerprint of the draft files Claude knows about
     */
    public function __construct(
        public readonly string $system,
        public readonly array $tools,
        public private(set) array $messages = [],
        public ?string $knownFiles = null,
    ) {}

    public static function fromObject(stdClass $data): self
    {
        return new self(
            $data->system,
            // Tools hold no empty object, so associative arrays encode back to the same JSON.
            json_decode((string) json_encode($data->tools), true),
            $data->messages,
            $data->knownFiles,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'system' => $this->system,
            'tools' => $this->tools,
            'messages' => $this->messages,
            'knownFiles' => $this->knownFiles,
        ];
    }

    public function isEmpty(): bool
    {
        return $this->messages === [];
    }

    public function addUserText(string $text): void
    {
        $this->messages[] = ['role' => 'user', 'content' => [['type' => 'text', 'text' => $text]]];
    }

    /**
     * Removes the last message when it is a text Claude has not answered.
     */
    public function dropUnansweredText(): void
    {
        $last = json_decode((string) json_encode(array_last($this->messages)), true);

        if (($last['role'] ?? null) === 'user' && $last['content'][0]['type'] === 'text') {
            array_pop($this->messages);
        }
    }

    public function addAssistant(Message $message): void
    {
        $content = $message->replayableContent();

        if ($content !== []) {
            $this->messages[] = ['role' => 'assistant', 'content' => $content];
        }
    }

    /**
     * @param  list<array{id: string, content: string, isError: bool}>  $results  one per tool call of the last answer
     */
    public function addToolResults(array $results): void
    {
        $this->messages[] = ['role' => 'user', 'content' => array_map(static fn (array $result): array => [
            'type' => 'tool_result',
            'tool_use_id' => $result['id'],
            'content' => $result['content'],
            ...$result['isError'] ? ['is_error' => true] : [],
        ], $results)];
    }
}
