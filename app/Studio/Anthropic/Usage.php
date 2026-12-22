<?php

declare(strict_types=1);

namespace App\Studio\Anthropic;

/**
 * @phpstan-type UsageArray array{input: int, output: int, cacheRead: int, cacheWrite: int}
 */
final readonly class Usage
{
    public function __construct(
        public int $input = 0,
        public int $output = 0,
        public int $cacheRead = 0,
        public int $cacheWrite = 0,
    ) {}

    /**
     * @param  array<string, mixed>  $usage  `usage` of the API
     */
    public static function fromApi(array $usage): self
    {
        return new self(
            (int) ($usage['input_tokens'] ?? 0),
            (int) ($usage['output_tokens'] ?? 0),
            (int) ($usage['cache_read_input_tokens'] ?? 0),
            (int) ($usage['cache_creation_input_tokens'] ?? 0),
        );
    }

    /**
     * @param  UsageArray  $usage
     */
    public static function fromArray(array $usage): self
    {
        return new self(...$usage);
    }

    public function plus(self $other): self
    {
        return new self(
            $this->input + $other->input,
            $this->output + $other->output,
            $this->cacheRead + $other->cacheRead,
            $this->cacheWrite + $other->cacheWrite,
        );
    }

    /**
     * @return UsageArray
     */
    public function toArray(): array
    {
        return [
            'input' => $this->input,
            'output' => $this->output,
            'cacheRead' => $this->cacheRead,
            'cacheWrite' => $this->cacheWrite,
        ];
    }
}
