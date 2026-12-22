<?php

declare(strict_types=1);

namespace App\Registry\Lint;

/**
 * @phpstan-type ViolationArray array{rule: string, severity: string, file: string, line: int, column: int, snippet: string, message: string, suggestion: string|null, reason?: string|null}
 */
final readonly class LintViolation
{
    public const string ERROR = 'error';

    public const string WARNING = 'warning';

    /** Waived by an annotation: listed apart, with its reason. */
    public const string IGNORED = 'ignored';

    public function __construct(
        public string $rule,
        public string $severity,
        public string $file,
        public int $line,
        public int $column,
        public string $snippet,
        public string $message,
        public ?string $suggestion = null,
        public ?string $reason = null,
    ) {}

    /**
     * @param  ViolationArray  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(...$data);
    }

    /**
     * @return ViolationArray
     */
    public function toArray(): array
    {
        return [
            'rule' => $this->rule,
            'severity' => $this->severity,
            'file' => $this->file,
            'line' => $this->line,
            'column' => $this->column,
            'snippet' => $this->snippet,
            'message' => $this->message,
            'suggestion' => $this->suggestion,
            ...$this->reason === null ? [] : ['reason' => $this->reason],
        ];
    }
}
