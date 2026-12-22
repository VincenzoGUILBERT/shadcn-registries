import { Link } from '@inertiajs/react';
import {
    MergeIcon,
    MousePointerClickIcon,
    SplitIcon,
    Undo2Icon,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { CopyButton } from '@/components/common/copy-button';
import { EmptyState } from '@/components/common/empty-state';
import { TierMark } from '@/components/tokens/tier-mark';
import { TokenChain } from '@/components/tokens/token-chain';
import { TokenGlyph, TokenSpecimen } from '@/components/tokens/token-preview';
import { ValueField } from '@/components/tokens/value-field';
import type { ColorMode } from '@/lib/theme';
import { revertTokenEdit, setTokenEdit } from '@/lib/token-edits';
import { canDependOnMode, countLabel, valueFor } from '@/lib/tokens';
import type { TokenResolver, TokenSlot, TokenValues } from '@/lib/tokens';
import { urls } from '@/lib/urls';
import { Button } from '@/registry/base/ui/button';
import type { Preset, Token } from '@/types/registry';

const slotLabels: Record<TokenSlot, string> = {
    value: 'Value, both modes',
    light: 'Light',
    dark: 'Dark',
};

function Section({
    title,
    action,
    children,
}: {
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="grid gap-2 border-t border-border px-3 py-3">
            <div className="flex h-6 items-center justify-between">
                <h3 className="text-xs font-medium">{title}</h3>
                {action}
            </div>
            {children}
        </section>
    );
}

interface TokenDetailProps {
    token: Token | null;
    tokens: Token[];
    resolver: TokenResolver;
    mode: ColorMode;
    preset: Preset | null;
    isEdited: boolean;
    onSelect: (name: string) => void;
}

export function TokenDetail({
    token,
    tokens,
    resolver,
    mode,
    preset,
    isEdited,
    onSelect,
}: TokenDetailProps) {
    if (!token) {
        return (
            <EmptyState
                icon={MousePointerClickIcon}
                title="No token selected"
                description="Pick a token in the list to see where its value comes from and edit it live."
            />
        );
    }

    const values = resolver.editable(token);
    const isSplit = values.value === null;
    const slots: TokenSlot[] = isSplit ? ['light', 'dark'] : ['value'];
    const resolved = resolver.resolve(`var(--${token.name})`, mode);
    const isPresetValue = resolver.presetValues(token.name) !== null;

    const update = (patch: Partial<TokenValues>) =>
        setTokenEdit(token, { ...values, ...patch });

    // Merging keeps the mode on screen, so the page does not change.
    const toggleSplit = () => {
        const css = valueFor(values, mode);

        update(
            isSplit
                ? { value: css, light: null, dark: null }
                : { value: null, light: css, dark: css },
        );
    };

    return (
        <div className="h-full scrollbar-thin overflow-y-auto">
            <header className="grid gap-1 px-3 py-3">
                <div className="flex items-center gap-1.5">
                    <TierMark tier={token.tier} />
                    <h2 className="min-w-0 truncate font-mono text-sm">
                        --{token.name}
                    </h2>
                    <CopyButton
                        value={`var(--${token.name})`}
                        label="Reference"
                    />
                </div>
                {token.description && (
                    <p className="text-xs text-muted-foreground">
                        {token.description}
                    </p>
                )}
                <p className="text-xs text-muted-foreground">
                    <span className="capitalize">{token.tier}</span>{' '}
                    {token.type}, declared in{' '}
                    <span className="font-mono">
                        @{token.registry}
                        {token.item && `/${token.item}`}
                    </span>
                    {token.theme && (
                        <>
                            , exposed to Tailwind as{' '}
                            <span className="font-mono">{token.theme}</span>
                        </>
                    )}
                </p>
            </header>
            <div className="px-3 pb-3">
                <TokenSpecimen type={token.type} css={resolved} />
            </div>
            <Section
                title="Value"
                action={
                    <span className="flex items-center gap-1">
                        {canDependOnMode(token) && (
                            <Button
                                variant="ghost"
                                size="xs"
                                onClick={toggleSplit}
                            >
                                {isSplit ? (
                                    <MergeIcon data-icon="inline-start" />
                                ) : (
                                    <SplitIcon data-icon="inline-start" />
                                )}
                                {isSplit ? 'Merge modes' : 'Split by mode'}
                            </Button>
                        )}
                        {isEdited && (
                            <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => revertTokenEdit(token.name)}
                            >
                                <Undo2Icon data-icon="inline-start" />
                                Revert
                            </Button>
                        )}
                    </span>
                }
            >
                {slots.map((slot) => (
                    <ValueField
                        key={`${token.name}:${slot}`}
                        label={slotLabels[slot]}
                        token={token}
                        tokens={tokens}
                        resolver={resolver}
                        mode={slot === 'value' ? mode : slot}
                        css={values[slot] ?? ''}
                        onChange={(css) => update({ [slot]: css })}
                    />
                ))}
                {isPresetValue && preset && (
                    <p className="text-xs text-muted-foreground">
                        The {preset.title} preset overrides this token, so the
                        screen may show another value. Edits here change the
                        registry, not the preset.
                    </p>
                )}
            </Section>
            <Section title={`Resolution in ${mode} mode`}>
                <TokenChain
                    node={resolver.chain(token, mode)}
                    resolver={resolver}
                    mode={mode}
                    renderName={(node) =>
                        node.token && node.name !== token.name ? (
                            <button
                                type="button"
                                className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                                onClick={() => onSelect(node.name)}
                            >
                                {node.name}
                            </button>
                        ) : (
                            node.name
                        )
                    }
                />
            </Section>
            <Section
                title={countLabel(
                    'Referenced by',
                    token.referencedBy.length,
                    'token',
                )}
            >
                <TokenNameList
                    names={token.referencedBy}
                    resolver={resolver}
                    mode={mode}
                    onSelect={onSelect}
                />
            </Section>
            <Section
                title={countLabel('Used by', token.usedBy.length, 'component')}
            >
                <UsedByList items={token.usedBy} />
            </Section>
        </div>
    );
}

export function TokenNameList({
    names,
    resolver,
    mode,
    onSelect,
}: {
    names: string[];
    resolver: TokenResolver;
    mode: ColorMode;
    onSelect: (name: string) => void;
}) {
    if (names.length === 0) {
        return (
            <p className="text-xs text-muted-foreground">
                No token points here.
            </p>
        );
    }

    return (
        <ul>
            {names.map((name) => {
                const token = resolver.get(name);

                return (
                    <li key={name}>
                        <button
                            type="button"
                            disabled={!token}
                            onClick={() => onSelect(name)}
                            className="flex h-6 w-full items-center gap-2 rounded-sm px-1 text-left font-mono text-xs outline-none hover:bg-muted focus-visible:ring-1 focus-visible:ring-ring"
                        >
                            {token && (
                                <TokenGlyph
                                    type={token.type}
                                    css={resolver.resolve(
                                        `var(--${name})`,
                                        mode,
                                    )}
                                />
                            )}
                            <span className="truncate">{name}</span>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}

/** `usedBy` entries (`registry/item`) as links to their workbench. */
export function UsedByList({ items }: { items: string[] }) {
    if (items.length === 0) {
        return (
            <p className="text-xs text-muted-foreground">
                No component reads it directly.
            </p>
        );
    }

    return (
        <ul className="flex flex-wrap gap-1">
            {items.map((reference) => {
                const [registry, item] = reference.split('/');

                return (
                    <li key={reference}>
                        <Link
                            href={urls.item(registry, item)}
                            className="inline-flex h-5 items-center rounded-sm bg-muted px-1.5 font-mono text-xs outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-1 focus-visible:ring-ring"
                        >
                            {item}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
