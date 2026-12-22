import { Link } from '@inertiajs/react';

import { DraftStatus } from '@/components/studio/draft-status';
import type { DraftSummary } from '@/types/studio';

const dateFormat = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
});

export function DraftList({ drafts }: { drafts: DraftSummary[] }) {
    return (
        <section aria-labelledby="drafts-title">
            <h2
                id="drafts-title"
                className="flex h-9 items-center border-b border-border px-5 text-xs font-medium"
            >
                Drafts
                <span className="ml-auto font-mono text-muted-foreground tabular-nums">
                    {drafts.length}
                </span>
            </h2>
            {drafts.length === 0 ? (
                <p className="px-5 py-4 text-xs text-muted-foreground">
                    Generated components wait here until you promote them to
                    their registry or discard them.
                </p>
            ) : (
                <ul className="divide-y divide-border border-b border-border">
                    {drafts.map((draft) => (
                        <li key={draft.id}>
                            <Link
                                href={`/studio/drafts/${draft.id}`}
                                className="flex h-9 items-center gap-4 px-5 text-xs outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                            >
                                <span className="min-w-0 flex-1 truncate font-mono">
                                    <span className="text-muted-foreground">
                                        {draft.namespace}/
                                    </span>
                                    {draft.item}
                                </span>
                                <span className="text-muted-foreground max-md:hidden">
                                    {draft.model}
                                </span>
                                <time
                                    dateTime={draft.updatedAt}
                                    className="text-muted-foreground tabular-nums max-md:hidden"
                                >
                                    {dateFormat.format(
                                        new Date(draft.updatedAt),
                                    )}
                                </time>
                                <span className="flex w-24 justify-end">
                                    <DraftStatus status={draft.status} />
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
