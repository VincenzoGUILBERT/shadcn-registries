import { cn } from 'cn';
import { SearchXIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { TokenNameList, UsedByList } from '@/components/tokens/token-detail';
import { TokenGlyph } from '@/components/tokens/token-preview';
import type { ColorMode } from '@/lib/theme';
import type { TokenEdits } from '@/lib/token-edits';
import { countLabel } from '@/lib/tokens';
import type { TokenResolver } from '@/lib/tokens';
import {
    Popover,
    PopoverContent,
    PopoverTitle,
    PopoverTrigger,
} from '@/registry/base/ui/popover';
import type { Token } from '@/types/registry';

interface TokenTableProps {
    tokens: Token[];
    resolver: TokenResolver;
    mode: ColorMode;
    edits: TokenEdits;
    selected: string | null;
    onSelect: (name: string) => void;
}

function ValueCell({
    token,
    css,
    mode,
    resolver,
    className,
}: {
    token: Token;
    css: string;
    mode: ColorMode;
    resolver: TokenResolver;
    className: string;
}) {
    return (
        <span className={cn('flex min-w-0 items-center gap-2', className)}>
            <TokenGlyph type={token.type} css={resolver.resolve(css, mode)} />
            <span className="truncate text-muted-foreground" title={css}>
                {css}
            </span>
        </span>
    );
}

function UsageButton({
    token,
    resolver,
    mode,
    onSelect,
}: Pick<TokenTableProps, 'resolver' | 'mode' | 'onSelect'> & {
    token: Token;
}) {
    const { referencedBy, usedBy } = token;

    if (referencedBy.length + usedBy.length === 0) {
        return (
            <span
                className="flex w-20 shrink-0 justify-end pr-1 text-muted-foreground/60"
                title="Not referenced and not used"
            >
                unused
            </span>
        );
    }

    return (
        <Popover>
            <PopoverTrigger
                className="relative flex h-5 w-20 shrink-0 items-center justify-end gap-2 rounded-sm pr-1 text-muted-foreground tabular-nums outline-none hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring"
                aria-label={`${token.name}: ${countLabel('referenced by', referencedBy.length, 'token')}, ${countLabel('used by', usedBy.length, 'component')}`}
            >
                <span className="w-7 text-right">{referencedBy.length}</span>
                <span className="w-7 text-right">{usedBy.length}</span>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                className="max-h-80 scrollbar-thin gap-2 overflow-y-auto p-3"
            >
                <PopoverTitle className="text-xs">
                    {countLabel('Referenced by', referencedBy.length, 'token')}
                </PopoverTitle>
                <TokenNameList
                    names={referencedBy}
                    resolver={resolver}
                    mode={mode}
                    onSelect={onSelect}
                />
                <p className="text-xs font-medium">
                    {countLabel('Used by', usedBy.length, 'component')}
                </p>
                <UsedByList items={usedBy} />
            </PopoverContent>
        </Popover>
    );
}

function TokenRow({
    token,
    resolver,
    mode,
    isEdited,
    isSelected,
    onSelect,
}: Pick<TokenTableProps, 'resolver' | 'mode' | 'onSelect'> & {
    token: Token;
    isEdited: boolean;
    isSelected: boolean;
}) {
    const ref = useRef<HTMLLIElement>(null);
    const values = resolver.values(token);
    const cell = { token, resolver };

    useEffect(() => {
        if (isSelected) {
            ref.current?.scrollIntoView({ block: 'nearest' });
        }
    }, [isSelected]);

    return (
        <li
            ref={ref}
            className={cn(
                'relative flex h-7 scroll-my-10 items-center gap-3 pr-2 pl-3 font-mono text-xs hover:bg-muted/50',
                isSelected &&
                    'bg-muted before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary hover:bg-muted',
            )}
        >
            <span className="flex w-2/5 min-w-0 items-center gap-1.5">
                <button
                    type="button"
                    data-token-row={token.name}
                    aria-pressed={isSelected}
                    className="truncate text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-1 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                    title={token.description ?? undefined}
                    onClick={() => onSelect(token.name)}
                >
                    {token.name}
                </button>
                {isEdited && (
                    <span
                        role="img"
                        aria-label="Unsaved edit"
                        title="Unsaved edit"
                        className="size-1.5 shrink-0 rounded-full bg-warning"
                    />
                )}
            </span>
            {values.value === null ? (
                <>
                    <ValueCell
                        {...cell}
                        css={values.light ?? ''}
                        mode="light"
                        className="flex-1"
                    />
                    <ValueCell
                        {...cell}
                        css={values.dark ?? ''}
                        mode="dark"
                        className="flex-1"
                    />
                </>
            ) : (
                <ValueCell
                    {...cell}
                    css={values.value}
                    mode={mode}
                    className="flex-1"
                />
            )}
            <UsageButton
                token={token}
                resolver={resolver}
                mode={mode}
                onSelect={onSelect}
            />
        </li>
    );
}

const groupLabel = (token: Token) =>
    token.group ?? token.item ?? token.type.replace('-', ' ');

/** Moves focus between rows with the arrow keys. */
function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;

    if (
        !target.dataset.tokenRow ||
        (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
    ) {
        return;
    }

    event.preventDefault();
    const rows = [
        ...event.currentTarget.querySelectorAll<HTMLElement>(
            '[data-token-row]',
        ),
    ];
    const offset = event.key === 'ArrowDown' ? 1 : -1;
    rows[rows.indexOf(target) + offset]?.focus();
}

export function TokenTable({
    tokens,
    resolver,
    mode,
    edits,
    selected,
    onSelect,
}: TokenTableProps) {
    if (tokens.length === 0) {
        return (
            <EmptyState
                icon={SearchXIcon}
                title="No token here"
                description="Nothing in this tier matches the current filters. The counts on the tabs show where matches are."
            />
        );
    }

    const groups = Object.entries(Object.groupBy(tokens, groupLabel));

    return (
        <div className="flex h-full flex-col">
            <div
                aria-hidden
                className="flex h-7 shrink-0 items-center gap-3 pr-2 pl-3 text-xs text-muted-foreground"
            >
                <span className="w-2/5">Name</span>
                <span className="flex-1">Light</span>
                <span className="flex-1">Dark</span>
                <span className="flex w-20 justify-end gap-2 pr-1">
                    <span
                        className="w-7 text-right"
                        title="Tokens pointing here"
                    >
                        Refs
                    </span>
                    <span
                        className="w-7 text-right"
                        title="Components using it"
                    >
                        Uses
                    </span>
                </span>
            </div>
            <div
                className="min-h-0 flex-1 scrollbar-thin overflow-y-auto"
                onKeyDown={onListKeyDown}
            >
                {groups.map(([group, entries = []]) => (
                    <section key={group}>
                        <h3 className="sticky top-0 z-(--z-sticky) flex h-6 items-center justify-between border-y border-border bg-muted px-3 text-xs text-muted-foreground">
                            <span className="first-letter:uppercase">
                                {group}
                            </span>
                            <span className="tabular-nums">
                                {entries.length}
                            </span>
                        </h3>
                        <ul>
                            {entries.map((token) => (
                                <TokenRow
                                    key={`${token.registry}/${token.name}`}
                                    token={token}
                                    resolver={resolver}
                                    mode={mode}
                                    isEdited={token.name in edits}
                                    isSelected={token.name === selected}
                                    onSelect={onSelect}
                                />
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}
