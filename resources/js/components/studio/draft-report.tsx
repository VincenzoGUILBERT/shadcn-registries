import {
    CircleCheckIcon,
    ListChecksIcon,
    TriangleAlertIcon,
} from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import {
    IgnoredViolations,
    ViolationList,
} from '@/components/common/violation-list';
import type { LintViolation } from '@/types/registry';
import type { DraftDetail, TypeDiagnostic } from '@/types/studio';

function toViolation(diagnostic: TypeDiagnostic): LintViolation {
    return {
        rule: diagnostic.code,
        severity: 'error',
        file: diagnostic.file,
        line: diagnostic.line,
        column: diagnostic.column,
        snippet: '',
        message: diagnostic.message,
        suggestion: null,
    };
}

/** Paths of a draft, relative to it. */
function relativeTo(alias: string, violations: LintViolation[]) {
    return violations.map((violation) => ({
        ...violation,
        file: violation.file.split(`${alias}/`).at(-1) ?? '',
    }));
}

/** Lint violations and type errors as one list, with paths inside the draft. */
export function draftProblems({
    alias,
    report,
}: Pick<DraftDetail, 'alias' | 'report'>): LintViolation[] {
    return report
        ? [
              ...relativeTo(alias, report.lint.violations),
              ...report.typecheck.diagnostics.map(toViolation),
          ]
        : [];
}

function Notice({ children }: { children: string }) {
    return (
        <p className="flex gap-1.5 border-b border-border bg-warning-subtle px-3 py-2 text-xs text-warning">
            <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0" />
            {children}
        </p>
    );
}

export function DraftReport({ draft }: { draft: DraftDetail }) {
    const { report } = draft;
    const problems = draftProblems(draft);

    if (!report) {
        return (
            <EmptyState
                icon={ListChecksIcon}
                title="Not validated yet"
                description="Tokens and types are checked after each answer, or when you press Validate."
            />
        );
    }

    return (
        <div className="flex h-full scrollbar-thin flex-col overflow-y-auto">
            {draft.isReportStale && (
                <Notice>
                    The files have changed since this report. Validate again.
                </Notice>
            )}
            {report.typecheck.problem && (
                <Notice>{report.typecheck.problem}</Notice>
            )}
            {problems.length > 0 ? (
                <ViolationList violations={problems} />
            ) : (
                <EmptyState
                    icon={CircleCheckIcon}
                    title="No problem found"
                    description={
                        report.typecheck.problem
                            ? 'Every value goes through a token. Types were not checked.'
                            : 'Every value goes through a token, and the types check out.'
                    }
                />
            )}
            <IgnoredViolations
                violations={relativeTo(draft.alias, report.lint.ignored)}
            />
        </div>
    );
}
