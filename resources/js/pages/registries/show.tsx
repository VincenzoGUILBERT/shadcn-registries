import { Head, Link } from '@inertiajs/react';
import {
    LayoutGridIcon,
    ListIcon,
    PackageOpenIcon,
    SearchXIcon,
    SwatchBookIcon,
} from 'lucide-react';
import { useState } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { FilterInput } from '@/components/common/filter-input';
import { LintStatus } from '@/components/common/lint-status';
import { DemoThumbnail } from '@/components/preview/demo-thumbnail';
import { TierMark } from '@/components/tokens/tier-mark';
import { usePersistedState } from '@/hooks/use-persisted-state';
import { urls } from '@/lib/urls';
import { buttonVariants } from '@/registry/base/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/registry/base/ui/toggle-group';
import type { ItemSummary, RegistrySummary } from '@/types/registry';

type View = 'grid' | 'list';

function TokenCount({ count }: { count: number }) {
    return (
        <span
            className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
            title={`${count} component tokens`}
        >
            <TierMark tier="component" />
            {count}
        </span>
    );
}

const linkClass =
    'truncate outline-none after:absolute after:inset-0 focus-visible:after:ring-1 focus-visible:after:ring-ring focus-visible:after:ring-inset';

function GridCell({ item }: { item: ItemSummary }) {
    return (
        <li className="relative flex min-w-0 flex-col bg-background ring-1 ring-border hover:bg-muted/40">
            <DemoThumbnail registry={item.registry} item={item.name} />
            <div className="flex items-center gap-3 border-t border-border px-3 py-2">
                <h3 className="flex min-w-0 flex-1 text-xs font-medium">
                    <Link
                        href={urls.item(item.registry, item.name)}
                        className={linkClass}
                        title={item.description}
                    >
                        {item.title}
                    </Link>
                </h3>
                <TokenCount count={item.tokenCount} />
                <LintStatus lint={item.lint} compact />
            </div>
        </li>
    );
}

function ListRow({ item }: { item: ItemSummary }) {
    return (
        <li className="relative flex h-8 items-center gap-3 px-3 text-xs hover:bg-muted/40">
            <h3 className="flex w-44 shrink-0 font-medium">
                <Link
                    href={urls.item(item.registry, item.name)}
                    className={linkClass}
                >
                    {item.title}
                </Link>
            </h3>
            <p className="min-w-0 flex-1 truncate text-muted-foreground">
                {item.description}
            </p>
            {!item.hasDemo && (
                <span className="shrink-0 text-muted-foreground">No demo</span>
            )}
            <span className="flex w-10 shrink-0">
                <TokenCount count={item.tokenCount} />
            </span>
            <span className="flex w-12 shrink-0">
                <LintStatus lint={item.lint} compact />
            </span>
        </li>
    );
}

interface RegistryPageProps {
    registry: RegistrySummary;
    items: ItemSummary[];
}

export default function RegistryShow({ registry, items }: RegistryPageProps) {
    const [filter, setFilter] = useState('');
    const [view, setView] = usePersistedState<View>('forge:items-view', 'grid');
    const query = filter.trim().toLowerCase();
    const matching = items.filter((item) =>
        [item.name, item.title, item.description, item.category].some((field) =>
            field.toLowerCase().includes(query),
        ),
    );
    const byCategory = Object.groupBy(matching, (item) => item.category);
    // Manifest order first, then whatever categories it does not list.
    const categories = [
        ...new Set([...registry.categories, ...Object.keys(byCategory)]),
    ].filter((category) => byCategory[category]?.length);

    return (
        <>
            <Head title={registry.title} />
            <div className="flex h-full flex-col">
                <header className="flex h-11 shrink-0 items-center gap-3 border-b border-border px-3">
                    <h1 className="shrink-0 font-mono text-sm font-semibold">
                        {registry.namespace}
                    </h1>
                    <p
                        className="min-w-0 flex-1 truncate text-xs text-muted-foreground"
                        title={registry.description}
                    >
                        {registry.description}
                    </p>
                    <LintStatus lint={registry.lint} />
                    <Link
                        href={urls.tokens(registry.name)}
                        className={buttonVariants({
                            variant: 'outline',
                            size: 'xs',
                        })}
                    >
                        <SwatchBookIcon data-icon="inline-start" />
                        Tokens
                    </Link>
                    <FilterInput
                        value={filter}
                        onValueChange={setFilter}
                        label="Filter by name or category"
                        className="w-56"
                    />
                    <ToggleGroup
                        size="sm"
                        spacing={1}
                        aria-label="View"
                        value={[view]}
                        onValueChange={([next]: string[]) => {
                            if (next) {
                                setView(next as View);
                            }
                        }}
                    >
                        <ToggleGroupItem
                            value="grid"
                            aria-label="Grid"
                            title="Grid"
                            className="h-6 min-w-6 px-1.5"
                        >
                            <LayoutGridIcon className="size-3.5" />
                        </ToggleGroupItem>
                        <ToggleGroupItem
                            value="list"
                            aria-label="List"
                            title="List"
                            className="h-6 min-w-6 px-1.5"
                        >
                            <ListIcon className="size-3.5" />
                        </ToggleGroupItem>
                    </ToggleGroup>
                </header>
                {items.length === 0 ? (
                    <EmptyState
                        icon={PackageOpenIcon}
                        title="This registry is empty"
                        description={
                            <>
                                Run{' '}
                                <code className="font-mono">
                                    php artisan registry:item {registry.name}{' '}
                                    name
                                </code>{' '}
                                to scaffold a component.
                            </>
                        }
                    />
                ) : matching.length === 0 ? (
                    <EmptyState
                        icon={SearchXIcon}
                        title={`No component matches “${filter}”`}
                        description="Try a category, such as forms or overlays."
                    />
                ) : (
                    <div className="min-h-0 flex-1 scrollbar-thin overflow-y-auto">
                        {categories.map((category) => {
                            const entries = byCategory[category] ?? [];

                            return (
                                <section key={category}>
                                    <h2 className="sticky top-0 z-(--z-sticky) flex h-7 items-center gap-2 border-b border-border bg-muted px-3 text-xs">
                                        <span className="first-letter:uppercase">
                                            {category.replace('-', ' ')}
                                        </span>
                                        <span className="text-muted-foreground tabular-nums">
                                            {entries.length}
                                        </span>
                                    </h2>
                                    {view === 'grid' ? (
                                        <ul className="grid grid-cols-2 gap-px border-b border-border lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                                            {entries.map((item) => (
                                                <GridCell
                                                    key={item.name}
                                                    item={item}
                                                />
                                            ))}
                                        </ul>
                                    ) : (
                                        <ul className="divide-y divide-border border-b border-border">
                                            {entries.map((item) => (
                                                <ListRow
                                                    key={item.name}
                                                    item={item}
                                                />
                                            ))}
                                        </ul>
                                    )}
                                </section>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
