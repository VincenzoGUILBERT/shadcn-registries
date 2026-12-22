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

    /** @var array<string, string> rules waived for the literal being checked, with the reasons */
    private array $waived = [];

    /** @var array<string, true> rules actually waived for that literal */
    private array $used = [];

    public function __construct(private readonly SourceFile $source) {}

    /**
     * Counts violations of some rules as ignored for the duration of a check.
     *
     * @param  array<string, string>  $reasons  keyed by rule
     * @return list<string> the rules that were broken
     */
    public function waive(array $reasons, callable $check): array
    {
        [$this->waived, $this->used] = [$reasons, []];
        $check();
        $this->waived = [];

        return array_keys($this->used);
    }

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
        $reason = $this->waived[$rule] ?? null;

        if ($reason !== null) {
            $severity = LintViolation::IGNORED;
            $this->used[$rule] = true;
        }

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
            reason: $reason,
        );
    }
}
