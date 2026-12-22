<?php

declare(strict_types=1);

namespace App\Studio\Validation;

use App\Registry\Lint\LintReport;
use App\Registry\Lint\LintViolation;
use App\Registry\Lint\TokenLinter;
use App\Studio\Draft;
use App\Studio\DraftRepository;

/**
 * Applies the rules of the target registry to a draft, then compiles it.
 */
final readonly class DraftValidator
{
    public function __construct(
        private DraftRepository $drafts,
        private ItemRules $itemRules,
        private TokenLinter $linter,
        private TypeChecker $types,
    ) {}

    /**
     * Validates the files and records the result on the draft, without saving it.
     */
    public function validate(Draft $draft): ValidationReport
    {
        $violations = $this->itemRules->lint($draft, $this->drafts->target($draft));

        // The linter reads tokens and files from the item: it needs a well-formed one.
        if (! array_any($violations, static fn (LintViolation $violation): bool => $violation->rule === ItemRules::INVALID_ITEM)) {
            $report = $this->linter->lint($this->drafts->asRegistry($draft))->report;
            $violations = [
                ...$violations,
                ...array_filter(
                    [...$report->violations, ...$report->ignored],
                    static fn (LintViolation $violation): bool => $violation->rule !== 'missing-file',
                ),
            ];
        }

        return $draft->report = new ValidationReport(
            new LintReport($violations),
            $this->types->check($draft),
            $draft->fingerprint(),
        );
    }
}
