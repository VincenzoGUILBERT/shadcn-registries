import { CircleCheckIcon, CircleXIcon, TriangleAlertIcon } from 'lucide-react';

interface LintSummary {
    passed: boolean;
    errorCount: number;
    warningCount: number;
}

const plural = (count: number, noun: string) =>
    `${count} ${noun}${count === 1 ? '' : 's'}`;

/** Icon and count. Shape and text carry the status, colour only repeats it. */
export function LintStatus({
    lint,
    compact = false,
}: {
    lint: LintSummary;
    /** Hides the text of a clean result, for dense rows. */
    compact?: boolean;
}) {
    if (lint.errorCount === 0 && lint.warningCount === 0) {
        return (
            <span className="inline-flex items-center gap-1 text-xs text-success">
                <CircleCheckIcon className="size-3.5" aria-hidden />
                <span className={compact ? 'sr-only' : undefined}>Clean</span>
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-2 text-xs whitespace-nowrap tabular-nums">
            {lint.errorCount > 0 && (
                <span
                    className="inline-flex items-center gap-1 text-destructive"
                    title={plural(lint.errorCount, 'error')}
                >
                    <CircleXIcon className="size-3.5" aria-hidden />
                    {compact ? (
                        <>
                            {lint.errorCount}
                            <span className="sr-only"> errors</span>
                        </>
                    ) : (
                        plural(lint.errorCount, 'error')
                    )}
                </span>
            )}
            {lint.warningCount > 0 && (
                <span
                    className="inline-flex items-center gap-1 text-warning"
                    title={plural(lint.warningCount, 'warning')}
                >
                    <TriangleAlertIcon className="size-3.5" aria-hidden />
                    {compact ? (
                        <>
                            {lint.warningCount}
                            <span className="sr-only"> warnings</span>
                        </>
                    ) : (
                        plural(lint.warningCount, 'warning')
                    )}
                </span>
            )}
        </span>
    );
}

export function LintDot({ passed }: { passed: boolean }) {
    return (
        <span
            role="img"
            aria-label={passed ? 'Lint passed' : 'Lint errors'}
            title={passed ? 'Lint passed' : 'Lint errors'}
            className={`size-1.5 shrink-0 ${passed ? 'rounded-full bg-success' : 'rotate-45 bg-destructive'}`}
        />
    );
}
