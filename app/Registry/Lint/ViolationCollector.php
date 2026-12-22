<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Source\SourceFile;

/**
 * Collects the violations of one source, translating offsets into positions.
 */
final class ViolationCollector
{
    private const int SNIPPET_LENGTH = 120;

    /** @var array<string, LintViolation> */
    private array $violations = [];

    public function __construct(private readonly SourceFile $source) {}

    public function error(string $rule, int $offset, string $snippet, string $message, ?string $suggestion = null): void
    {
        $this->add(LintViolation::ERROR, $rule, $offset, $snippet, $message, $suggestion);
    }

    public function warning(string $rule, int $offset, string $snippet, string $message, ?string $suggestion = null): void
    {
        $this->add(LintViolation::WARNING, $rule, $offset, $snippet, $message, $suggestion);
    }

    /**
     * @return list<LintViolation>
     */
    public function all(): array
    {
        return array_values($this->violations);
    }

    private function add(string $severity, string $rule, int $offset, string $snippet, string $message, ?string $suggestion): void
    {
        [$line, $column] = $this->source->positionAt($offset);

        $this->violations["{$rule}:{$offset}:{$message}"] ??= new LintViolation(
            rule: $rule,
            severity: $severity,
            file: $this->source->relativePath(),
            line: $line,
            column: $column,
            snippet: mb_strimwidth(trim(str_replace("\x01", '…', (string) preg_replace('/\x01+/', "\x01", $snippet))), 0, self::SNIPPET_LENGTH, '…'),
            message: $message,
            suggestion: $suggestion,
        );
    }
}
