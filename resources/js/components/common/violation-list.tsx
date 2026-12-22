import {
    ArrowRightIcon,
    CircleXIcon,
    EyeOffIcon,
    TriangleAlertIcon,
} from 'lucide-react';

import { CopyButton } from '@/components/common/copy-button';
import type { LintViolation } from '@/types/registry';

function groupByFile(violations: LintViolation[]) {
    return Object.entries(
        Object.groupBy(violations, (violation) => violation.file),
    );
}

/** Renders `backticked` parts of a linter message as code. */
function InlineCode({ text }: { text: string }) {
    return text.split('`').map((part, index) =>
        index % 2 === 1 ? (
            <code key={index} className="font-mono">
                {part}
            </code>
        ) : (
            part
        ),
    );
}

const severities = {
    error: { icon: CircleXIcon, className: 'text-destructive' },
    warning: { icon: TriangleAlertIcon, className: 'text-warning' },
    ignored: { icon: EyeOffIcon, className: 'text-muted-foreground' },
};

function ViolationRow({ violation }: { violation: LintViolation }) {
    const { icon: Icon, className } = severities[violation.severity];

    return (
        <li className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 px-3 py-2 hover:bg-muted/40">
            <Icon
                className={`mt-0.5 size-3.5 ${className}`}
                aria-label={violation.severity}
            />
            <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-baseline gap-x-3 text-xs">
                    <span className="min-w-0 flex-1 basis-48">
                        <InlineCode text={violation.message} />
                    </span>
                    <span className="font-mono text-muted-foreground">
                        {violation.rule}
                    </span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                        {violation.line}:{violation.column}
                    </span>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    {violation.snippet && (
                        <code className="max-w-full truncate rounded-sm bg-muted px-1.5 py-0.5 font-mono text-foreground">
                            {violation.snippet}
                        </code>
                    )}
                    {violation.reason && (
                        <span className="min-w-0">
                            Ignored: {violation.reason}
                        </span>
                    )}
                    {!violation.reason && violation.suggestion && (
                        <>
                            <ArrowRightIcon
                                className="size-3 shrink-0"
                                aria-label="Suggestion:"
                            />
                            <span className="min-w-0">
                                <InlineCode text={violation.suggestion} />
                            </span>
                        </>
                    )}
                </div>
            </div>
        </li>
    );
}

export function ViolationList({ violations }: { violations: LintViolation[] }) {
    return (
        <div>
            {groupByFile(violations).map(([file, entries = []]) => (
                <section key={file}>
                    <h3 className="sticky top-0 z-(--z-sticky) flex h-7 items-center gap-1 border-b border-border bg-muted pr-1 pl-3">
                        <span className="truncate font-mono text-xs">
                            {file}
                        </span>
                        <CopyButton
                            value={`${file}:${entries[0]?.line ?? 1}`}
                            label="File path"
                        />
                        <span className="ml-auto pr-2 text-xs text-muted-foreground tabular-nums">
                            {entries.length}
                        </span>
                    </h3>
                    <ul className="divide-y divide-border border-b border-border">
                        {entries.map((violation, index) => (
                            <ViolationRow
                                key={`${violation.rule}:${violation.line}:${violation.column}:${index}`}
                                violation={violation}
                            />
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}

/** What annotations waived, with their reasons. Nothing when there is none. */
export function IgnoredViolations({
    violations,
}: {
    violations: LintViolation[];
}) {
    if (violations.length === 0) {
        return null;
    }

    return (
        <section>
            <h2 className="flex h-8 items-center gap-2 border-y border-border px-3 text-xs font-medium">
                Ignored on purpose
                <span className="font-normal text-muted-foreground tabular-nums">
                    {violations.length}
                </span>
            </h2>
            <ViolationList violations={violations} />
        </section>
    );
}
