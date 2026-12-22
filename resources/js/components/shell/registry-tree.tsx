import { Link, router, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { ChevronRightIcon, SwatchBookIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

import { FilterInput } from '@/components/common/filter-input';
import { LintDot } from '@/components/common/lint-status';
import { useTree } from '@/components/shell/use-tree';
import type { TreeNode } from '@/components/shell/use-tree';
import { usePersistedState } from '@/hooks/use-persisted-state';
import { groupByCategory } from '@/lib/categories';
import { urls } from '@/lib/urls';
import type { NavRegistry } from '@/types/registry';

interface NavNode extends TreeNode {
    label: string;
    kind: 'registry' | 'tokens' | 'category' | 'item';
    count?: number;
    lintPassed?: boolean;
}

type Expansion = Record<string, boolean>;

function matches(query: string, ...fields: string[]) {
    return fields.some((field) => field.toLowerCase().includes(query));
}

/** Flattens the registries into the rows currently visible. */
function buildNodes(
    nav: NavRegistry[],
    query: string,
    expansion: Expansion,
    path: string,
): NavNode[] {
    return nav.flatMap((registry) => {
        const items = query
            ? registry.items.filter((item) =>
                  matches(query, item.name, item.title, item.category),
              )
            : registry.items;
        const registryId = urls.registry(registry.name);

        if (query && !items.length && !matches(query, registry.name)) {
            return [];
        }

        const expanded = query !== '' || (expansion[registryId] ?? true);
        const root: NavNode = {
            id: registryId,
            kind: 'registry',
            level: 1,
            parentId: null,
            href: registryId,
            expanded,
            label: registry.namespace,
            count: registry.itemCount,
            lintPassed: registry.lintPassed,
        };

        if (!expanded) {
            return [root];
        }

        const tokens: NavNode = {
            id: urls.tokens(registry.name),
            kind: 'tokens',
            level: 2,
            parentId: registryId,
            href: urls.tokens(registry.name),
            expanded: null,
            label: 'Tokens',
        };

        const categories = groupByCategory(items, registry.categories).flatMap(
            ([category, entries]) => {
                const id = `${registryId}#${category}`;
                const isActive = entries.some(
                    (item) => urls.item(registry.name, item.name) === path,
                );
                const open = query !== '' || (expansion[id] ?? isActive);
                const branch: NavNode = {
                    id,
                    kind: 'category',
                    level: 2,
                    parentId: registryId,
                    href: null,
                    expanded: open,
                    label: category,
                    count: entries.length,
                };

                return open
                    ? [
                          branch,
                          ...entries.map((item): NavNode => ({
                              id: urls.item(registry.name, item.name),
                              kind: 'item',
                              level: 3,
                              parentId: id,
                              href: urls.item(registry.name, item.name),
                              expanded: null,
                              label: item.name,
                              lintPassed: item.lintPassed,
                          })),
                      ]
                    : [branch];
            },
        );

        return [root, ...(query ? [] : [tokens]), ...categories];
    });
}

const indent: Record<number, string> = { 1: 'pl-1.5', 2: 'pl-5', 3: 'pl-10' };

function NodeContent({
    node,
    onToggle,
}: {
    node: NavNode;
    onToggle: () => void;
}): ReactNode {
    return (
        <>
            {node.expanded !== null && (
                <span
                    aria-hidden
                    className="-my-1 -ml-0.5 flex size-5 shrink-0 items-center justify-center"
                    onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onToggle();
                    }}
                >
                    <ChevronRightIcon
                        className={cn(
                            'size-3.5 text-muted-foreground transition-transform duration-(--duration-fast)',
                            node.expanded && 'rotate-90',
                        )}
                    />
                </span>
            )}
            {node.kind === 'tokens' && (
                <SwatchBookIcon className="mr-0.5 size-3.5 shrink-0 text-muted-foreground" />
            )}
            <span
                className={cn(
                    'truncate',
                    node.kind === 'registry' && 'font-mono font-medium',
                    node.kind === 'category' && 'text-muted-foreground',
                )}
            >
                {node.label}
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-2 pr-2">
                {node.count !== undefined && (
                    <span className="tabular-nums opacity-60">
                        {node.count}
                    </span>
                )}
                {node.lintPassed !== undefined && (
                    <LintDot passed={node.lintPassed} />
                )}
            </span>
        </>
    );
}

export function RegistryTree({ onNavigate }: { onNavigate?: () => void }) {
    const { url, props } = usePage();
    const [filter, setFilter] = useState('');
    const [expansion, setExpansion] = usePersistedState<Expansion>(
        'forge:tree',
        {},
    );
    const path = url.split('?')[0];
    const query = filter.trim().toLowerCase();
    const nodes = buildNodes(props.nav, query, expansion, path);
    const toggle = (node: NavNode, expanded: boolean) =>
        setExpansion({ ...expansion, [node.id]: expanded });

    const { treeRef, nodeProps, focusFirst } = useTree({
        nodes,
        activeId: path,
        onToggle: toggle,
        onOpen: (node) => {
            if (node.href) {
                router.visit(node.href);
                onNavigate?.();
            } else {
                toggle(node, !node.expanded);
            }
        },
    });

    useEffect(() => {
        treeRef.current
            ?.querySelector('[aria-current="page"]')
            ?.scrollIntoView({ block: 'nearest' });
    }, [path, treeRef]);

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="border-b border-sidebar-border p-2">
                <FilterInput
                    value={filter}
                    onValueChange={setFilter}
                    label="Filter components"
                    onKeyDown={(event) => {
                        if (event.key === 'ArrowDown') {
                            event.preventDefault();
                            focusFirst();
                        }
                    }}
                />
            </div>
            <div
                ref={treeRef}
                role="tree"
                aria-label="Registries"
                className="min-h-0 flex-1 scrollbar-thin overflow-y-auto py-1.5"
            >
                {nodes.map((node) => {
                    const isActive = node.id === path;
                    const className = cn(
                        'relative flex h-6 w-full cursor-default items-center gap-1 text-xs text-sidebar-foreground outline-none select-none hover:bg-sidebar-accent/60 focus-visible:ring-1 focus-visible:ring-sidebar-ring focus-visible:ring-inset',
                        indent[node.level],
                        isActive &&
                            'bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-sidebar-primary',
                    );
                    const content = (
                        <NodeContent
                            node={node}
                            onToggle={() => toggle(node, !node.expanded)}
                        />
                    );

                    return node.href ? (
                        <Link
                            key={node.id}
                            href={node.href}
                            className={className}
                            {...nodeProps(node)}
                            onClick={onNavigate}
                        >
                            {content}
                        </Link>
                    ) : (
                        <div
                            key={node.id}
                            className={className}
                            {...nodeProps(node)}
                            onClick={() => toggle(node, !node.expanded)}
                        >
                            {content}
                        </div>
                    );
                })}
                {nodes.length === 0 && (
                    <p className="px-3 py-2 text-xs text-muted-foreground">
                        {filter
                            ? `No component matches “${filter}”.`
                            : 'No registry found.'}
                    </p>
                )}
            </div>
        </div>
    );
}
