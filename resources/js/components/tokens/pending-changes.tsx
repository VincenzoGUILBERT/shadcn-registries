import { router, usePage } from '@inertiajs/react';
import { ArrowRightIcon, PencilRulerIcon, Undo2Icon } from 'lucide-react';
import { useState } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { TokenGlyph } from '@/components/tokens/token-preview';
import { useStore } from '@/hooks/use-store';
import { copyText } from '@/lib/clipboard';
import {
    clearTokenEdits,
    editsToCss,
    revertTokenEdit,
    toTokenChange,
    tokenEditsStore,
} from '@/lib/token-edits';
import type { TokenEdit } from '@/lib/token-edits';
import { isValidValue, tokenValues, valueFor } from '@/lib/tokens';
import type { TokenResolver } from '@/lib/tokens';
import { urls } from '@/lib/urls';
import { Button } from '@/registry/base/ui/button';
import { Spinner } from '@/registry/base/ui/spinner';
import { toast } from '@/registry/base/ui/toast';

const modes = ['light', 'dark'] as const;

/** Keeps the refused edit, so that changing the token clears its message. */
type SaveErrors = Record<string, { edit: TokenEdit; message: string }>;

function conversionNote({ token, next }: TokenEdit): string | null {
    if (token.value !== null && next.value === null) {
        return 'Split into light and dark';
    }

    return token.value === null && next.value !== null
        ? 'Merged into one value'
        : null;
}

/** `changes.<index>[.<field>]` errors of a save, matched to the edits sent. */
function errorsByToken(
    errors: Record<string, string>,
    sent: TokenEdit[],
): SaveErrors {
    return Object.fromEntries(
        Object.entries(errors).flatMap(([key, message]) => {
            const edit = sent[Number(key.split('.')[1])];

            return edit ? [[edit.token.name, { edit, message }]] : [];
        }),
    );
}

function DiffLines({
    edit,
    resolver,
}: {
    edit: TokenEdit;
    resolver: TokenResolver;
}) {
    const previous = tokenValues(edit.token);
    const isSingle = previous.value !== null && edit.next.value !== null;
    const slots = isSingle ? modes.slice(0, 1) : modes;

    return slots.map((mode) => {
        const from = valueFor(previous, mode);
        const to = valueFor(edit.next, mode);

        if (from === to) {
            return null;
        }

        return (
            <div key={mode} className="grid gap-0.5 font-mono text-xs">
                {!isSingle && (
                    <span className="font-sans text-muted-foreground">
                        {mode === 'light' ? 'Light' : 'Dark'}
                    </span>
                )}
                {[from, to].map((css, index) => (
                    <span
                        key={index}
                        className="flex min-w-0 items-center gap-2"
                    >
                        <ArrowRightIcon
                            className={`size-3 shrink-0 text-muted-foreground ${index === 0 ? 'invisible' : ''}`}
                        />
                        <TokenGlyph
                            type={edit.token.type}
                            css={resolver.resolve(css, mode)}
                        />
                        <span
                            className={`break-all ${index === 0 ? 'text-muted-foreground line-through' : ''}`}
                        >
                            {css}
                        </span>
                    </span>
                ))}
            </div>
        );
    });
}

function isEditValid({ token, next }: TokenEdit, resolver: TokenResolver) {
    return modes.every((mode) =>
        isValidValue(token.type, resolver.resolve(valueFor(next, mode), mode)),
    );
}

interface PendingChangesProps {
    resolver: TokenResolver;
    onSelect: (name: string) => void;
}

export function PendingChanges({ resolver, onSelect }: PendingChangesProps) {
    const { app } = usePage().props;
    const edits = Object.values(useStore(tokenEditsStore));
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<SaveErrors>({});

    if (edits.length === 0) {
        return (
            <EmptyState
                icon={PencilRulerIcon}
                title="No unsaved edits"
                description={
                    app.canWrite
                        ? 'Edit a token and the whole tool follows live. Nothing is written until you save.'
                        : 'Edit a token to try it live in this browser, then copy the result as CSS or JSON.'
                }
            />
        );
    }

    const byRegistry = Object.entries(
        Object.groupBy(edits, (edit) => edit.token.registry),
    );
    const allValid = edits.every((edit) => isEditValid(edit, resolver));

    const save = (registry: string, entries: TokenEdit[]) => {
        router.put(
            urls.tokens(registry),
            { changes: entries.map((edit) => ({ ...toTokenChange(edit) })) },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    setErrors({});
                    clearTokenEdits(registry);
                    toast.add({
                        title: `Saved ${entries.length} token${entries.length === 1 ? '' : 's'} to @${registry}`,
                        description: import.meta.env.DEV
                            ? undefined
                            : 'Rebuild the assets to see them in the compiled CSS.',
                        type: 'success',
                    });
                },
                onError: (failures) => {
                    const refused = errorsByToken(failures, entries);
                    const [firstFailure] = Object.values(failures);

                    setErrors(refused);
                    toast.add({
                        title: 'Nothing was saved',
                        description:
                            Object.keys(refused).length > 0
                                ? 'Fix the edits marked in the list, then save again.'
                                : firstFailure,
                        type: 'error',
                    });
                },
            },
        );
    };

    return (
        <div className="flex h-full flex-col">
            <ul className="min-h-0 flex-1 scrollbar-thin divide-y divide-border overflow-y-auto">
                {edits.map((edit) => (
                    <li key={edit.token.name} className="grid gap-1.5 p-3">
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => onSelect(edit.token.name)}
                                className="min-w-0 truncate rounded-sm font-mono text-xs font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                            >
                                {edit.token.name}
                            </button>
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                className="ml-auto"
                                aria-label={`Revert ${edit.token.name}`}
                                title="Revert"
                                onClick={() => revertTokenEdit(edit.token.name)}
                            >
                                <Undo2Icon />
                            </Button>
                        </div>
                        {conversionNote(edit) && (
                            <p className="text-xs text-muted-foreground">
                                {conversionNote(edit)}
                            </p>
                        )}
                        <DiffLines edit={edit} resolver={resolver} />
                        {errors[edit.token.name]?.edit === edit && (
                            <p
                                role="alert"
                                className="text-xs text-destructive"
                            >
                                {errors[edit.token.name].message}
                            </p>
                        )}
                    </li>
                ))}
            </ul>
            <footer className="grid gap-2 border-t border-border p-3">
                {!app.canWrite && (
                    <p className="text-xs text-muted-foreground">
                        This server is read-only, so edits stay in this browser.
                        Copy them to keep them.
                    </p>
                )}
                {!allValid && (
                    <p className="text-xs text-destructive">
                        Fix or revert the invalid values before saving.
                    </p>
                )}
                {app.canWrite &&
                    byRegistry.map(([registry, entries = []]) => (
                        <Button
                            key={registry}
                            size="sm"
                            className="w-full text-xs"
                            disabled={saving || !allValid}
                            onClick={() => save(registry, entries)}
                        >
                            {saving && <Spinner data-icon="inline-start" />}
                            Save {entries.length} to @{registry}
                        </Button>
                    ))}
                <div className="flex gap-1">
                    <Button
                        variant="outline"
                        size="xs"
                        onClick={() => void copyText(editsToCss(edits), 'CSS')}
                    >
                        Copy CSS
                    </Button>
                    <Button
                        variant="outline"
                        size="xs"
                        onClick={() =>
                            void copyText(
                                JSON.stringify(
                                    { changes: edits.map(toTokenChange) },
                                    null,
                                    2,
                                ),
                                'JSON',
                            )
                        }
                    >
                        Copy JSON
                    </Button>
                    <Button
                        variant="ghost"
                        size="xs"
                        className="ml-auto"
                        onClick={() => clearTokenEdits()}
                    >
                        Discard all
                    </Button>
                </div>
            </footer>
        </div>
    );
}
