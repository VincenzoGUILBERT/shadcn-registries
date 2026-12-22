import { router } from '@inertiajs/react';
import { ListChecksIcon, PackageCheckIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/registry/base/ui/alert-dialog';
import { Button } from '@/registry/base/ui/button';
import { Spinner } from '@/registry/base/ui/spinner';
import { toast } from '@/registry/base/ui/toast';
import type { DraftDetail } from '@/types/studio';

/** Why the draft cannot be promoted yet, null when it can. */
function promotionBlocker({
    files,
    report,
    isReportStale,
}: DraftDetail): string | null {
    if (files.some(({ content }) => content === null)) {
        return 'Its three files must be written first';
    }

    if (!report || isReportStale) {
        return 'Validate it before promoting';
    }

    return report.passed ? null : 'Fix its errors before promoting';
}

export function DraftActions({
    draft,
    isGenerating,
}: {
    draft: DraftDetail;
    isGenerating: boolean;
}) {
    const [pending, setPending] = useState<'validate' | 'promote' | null>(null);
    const url = `/studio/drafts/${draft.id}`;
    const blocker = promotionBlocker(draft);
    const isBusy = isGenerating || pending !== null;

    const run = (action: 'validate' | 'promote') => {
        router.post(
            `${url}/${action}`,
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setPending(action),
                onFinish: () => setPending(null),
                onError: (errors) =>
                    toast.add({
                        type: 'error',
                        title:
                            action === 'promote'
                                ? 'Not promoted'
                                : 'Not validated',
                        description: errors.draft,
                    }),
                onSuccess: () => {
                    if (action === 'promote') {
                        toast.add({
                            type: 'success',
                            title: `${draft.namespace}/${draft.item} added`,
                            description: `Its files are in the ${draft.registry} registry.`,
                        });
                    }
                },
            },
        );
    };

    return (
        <div className="flex shrink-0 items-center gap-1.5">
            {blocker && !isGenerating && (
                <span className="mr-1 text-xs text-muted-foreground max-xl:hidden">
                    {blocker}
                </span>
            )}
            <AlertDialog>
                <AlertDialogTrigger
                    render={
                        <Button variant="ghost" size="xs" disabled={isBusy} />
                    }
                >
                    <Trash2Icon data-icon="inline-start" />
                    Discard
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Discard this draft?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Its files and the conversation are deleted. This
                            cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Keep it</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            onClick={() => router.delete(url)}
                        >
                            Discard draft
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Button
                variant="outline"
                size="xs"
                disabled={isBusy}
                onClick={() => run('validate')}
            >
                {pending === 'validate' ? (
                    <Spinner data-icon="inline-start" />
                ) : (
                    <ListChecksIcon data-icon="inline-start" />
                )}
                Validate
            </Button>
            <Button
                size="xs"
                disabled={isBusy || blocker !== null}
                title={blocker ?? undefined}
                onClick={() => run('promote')}
            >
                {pending === 'promote' ? (
                    <Spinner data-icon="inline-start" />
                ) : (
                    <PackageCheckIcon data-icon="inline-start" />
                )}
                Promote to {draft.namespace}
            </Button>
        </div>
    );
}
