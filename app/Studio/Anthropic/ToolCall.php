<?php

declare(strict_types=1);

namespace App\Studio\Anthropic;

final readonly class ToolCall
{
    /**
     * @param  array<string, mixed>|null  $input  null when the streamed input is not a JSON object
     * @param  string  $rawInput  the input as streamed
     */
    public function __construct(
        public string $id,
        public string $name,
        public ?array $input,
        public string $rawInput,
    ) {}
}
