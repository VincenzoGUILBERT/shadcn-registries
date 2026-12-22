<?php

declare(strict_types=1);

namespace App\Studio\Validation;

use App\Registry\Lint\LintReport;
use App\Registry\Lint\LintViolation;

/**
 * @phpstan-import-type ReportArray from LintReport as LintReportArray
 * @phpstan-import-type TypecheckArray from TypecheckResult
 *
 * @phpstan-type ReportArray array{passed: bool, files: string, lint: LintReportArray, typecheck: TypecheckArray}
 */
final readonly class ValidationReport
{
    /**
     * @param  string  $files  fingerprint of the files validated
     */
    public function __construct(
        public LintReport $lint,
        public TypecheckResult $typecheck,
        public string $files,
    ) {}

    /**
     * A compiler that cannot run does not fail the draft, it is reported on its own.
     */
    public function passed(): bool
    {
        return $this->lint->passed() && $this->typecheck->diagnostics === [];
    }

    /**
     * What has to be fixed, for Claude.
     */
    public function describe(): string
    {
        $lines = array_map(
            static fn (LintViolation $violation): string => sprintf(
                '- [%s] %s:%d:%d %s `%s`: %s%s',
                $violation->severity,
                self::shorten($violation->file),
                $violation->line,
                $violation->column,
                $violation->rule,
                $violation->snippet,
                $violation->message,
                $violation->suggestion === null ? '' : " Hint: {$violation->suggestion}",
            ),
            $this->lint->violations,
        );

        foreach ($this->typecheck->diagnostics as $diagnostic) {
            $lines[] = "- [error] {$diagnostic->file}:{$diagnostic->line}:{$diagnostic->column} {$diagnostic->code}: {$diagnostic->message}";
        }

        $summary = sprintf(
            '%s: %d lint errors, %d lint warnings, %s.',
            $this->passed() ? 'PASSED' : 'FAILED',
            $this->lint->errorCount,
            $this->lint->warningCount,
            $this->typecheck->problem === null
                ? count($this->typecheck->diagnostics).' type errors'
                : 'types not checked',
        );

        return implode("\n", [$summary, ...$lines]);
    }

    /**
     * @param  ReportArray  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            LintReport::fromArray([...$data['lint']['violations'], ...$data['lint']['ignored']]),
            TypecheckResult::fromArray($data['typecheck']),
            $data['files'],
        );
    }

    /**
     * @return ReportArray
     */
    public function toArray(): array
    {
        return [
            'passed' => $this->passed(),
            'files' => $this->files,
            'lint' => $this->lint->toArray(),
            'typecheck' => $this->typecheck->toArray(),
        ];
    }

    private static function shorten(string $file): string
    {
        return (string) preg_replace('#^.*?/?_drafts/[^/]+/#', '', $file);
    }
}
