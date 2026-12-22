<?php

declare(strict_types=1);

namespace App\Studio\Validation;

/**
 * An error of the TypeScript compiler.
 *
 * @phpstan-type DiagnosticArray array{file: string, line: int, column: int, code: string, message: string}
 */
final readonly class TypeDiagnostic
{
    /**
     * @param  string  $file  relative to the draft
     */
    public function __construct(
        public string $file,
        public int $line,
        public int $column,
        public string $code,
        public string $message,
    ) {}

    /**
     * @param  DiagnosticArray  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(...$data);
    }

    /**
     * @return DiagnosticArray
     */
    public function toArray(): array
    {
        return [
            'file' => $this->file,
            'line' => $this->line,
            'column' => $this->column,
            'code' => $this->code,
            'message' => $this->message,
        ];
    }
}
