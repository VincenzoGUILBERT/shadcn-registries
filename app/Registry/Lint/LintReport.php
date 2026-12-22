<?php

declare(strict_types=1);

namespace App\Registry\Lint;

/**
 * @phpstan-import-type ViolationArray from LintViolation
 *
 * @phpstan-type LintSummary array{passed: bool, errorCount: int, warningCount: int, ignoredCount: int}
 * @phpstan-type ReportArray array{passed: bool, errorCount: int, warningCount: int, ignoredCount: int, violations: list<ViolationArray>, ignored: list<ViolationArray>}
 */
final readonly class LintReport
{
    public int $errorCount;

    public int $warningCount;

    /** @var list<LintViolation> waived by an annotation */
    public array $ignored;

    /** @var list<LintViolation> errors and warnings, sorted by file and position */
    public array $violations;

    /**
     * @param  list<LintViolation>  $violations
     */
    public function __construct(array $violations = [])
    {
        usort($violations, static fn (LintViolation $a, LintViolation $b): int => [$a->file, $a->line, $a->column, $a->rule] <=> [$b->file, $b->line, $b->column, $b->rule]);

        $isIgnored = static fn (LintViolation $violation): bool => $violation->severity === LintViolation::IGNORED;
        $this->ignored = array_values(array_filter($violations, $isIgnored));
        $violations = array_values(array_filter($violations, static fn (LintViolation $violation): bool => ! $isIgnored($violation)));

        $this->violations = $violations;
        $this->errorCount = count(array_filter($violations, static fn (LintViolation $violation): bool => $violation->severity === LintViolation::ERROR));
        $this->warningCount = count($violations) - $this->errorCount;
    }

    /**
     * @param  list<ViolationArray>  $violations
     */
    public static function fromArray(array $violations): self
    {
        return new self(array_map(LintViolation::fromArray(...), $violations));
    }

    public function passed(): bool
    {
        return $this->errorCount === 0;
    }

    /**
     * @return list<ViolationArray> what `fromArray` takes, ignored violations included
     */
    public function all(): array
    {
        return array_map(
            static fn (LintViolation $violation): array => $violation->toArray(),
            [...$this->violations, ...$this->ignored],
        );
    }

    /**
     * @return LintSummary
     */
    public function summary(): array
    {
        return [
            'passed' => $this->passed(),
            'errorCount' => $this->errorCount,
            'warningCount' => $this->warningCount,
            'ignoredCount' => count($this->ignored),
        ];
    }

    /**
     * @return ReportArray
     */
    public function toArray(): array
    {
        return [
            ...$this->summary(),
            'violations' => array_map(static fn (LintViolation $violation): array => $violation->toArray(), $this->violations),
            'ignored' => array_map(static fn (LintViolation $violation): array => $violation->toArray(), $this->ignored),
        ];
    }
}
