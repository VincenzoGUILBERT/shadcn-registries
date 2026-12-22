import { Head, Link, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { CircleCheckIcon, FilterXIcon, ListChecksIcon } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';

import { EmptyState } from '@/components/common/empty-state';
import { FilterInput } from '@/components/common/filter-input';
import { LintStatus } from '@/components/common/lint-status';
import { PanelTab, PanelTabsList } from '@/components/common/panel-tabs';
import {
    IgnoredViolations,
    ViolationList,
} from '@/components/common/violation-list';
import { queryParam, urls } from '@/lib/urls';
import { Button } from '@/registry/base/ui/button';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/registry/base/ui/resizable';
import { Tabs, TabsContent } from '@/registry/base/ui/tabs';
import type { LintViolation, RegistryLintReport } from '@/types/registry';

type SeverityFilter = 'all' | LintViolation['severity'];

function Facet({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="border-b border-border py-2">
            <h2 className="px-3 pb-1 text-xs font-medium">{title}</h2>
            <ul>{children}</ul>
        </section>
    );
}

function FacetRow({
    isActive,
    onClick,
    label,
    mono = false,
    children,
}: {
    isActive: boolean;
    onClick: () => void;
    label: string;
    mono?: boolean;
    children: ReactNode;
}) {
    return (
        <li>
            <button
                type="button"
                aria-pressed={isActive}
                onClick={onClick}
                className={cn(
                    'flex h-6 w-full items-center gap-2 px-3 text-xs outline-none hover:bg-muted/50 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                    isActive && 'bg-muted hover:bg-muted',
                )}
            >
                <span className={cn('truncate', mono && 'font-mono')}>
                    {label}
                </span>
                <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
                    {children}
                </span>
            </button>
        </li>
    );
}

function ruleCounts(violations: LintViolation[]) {
    return Object.entries(
        Object.groupBy(violations, (violation) => violation.rule),
    )
        .map(([rule, entries = []]) => ({ rule, count: entries.length }))
        .sort((a, b) => b.count - a.count);
}

function ReportView({
    report,
    initialItem,
}: {
    report: RegistryLintReport;
    initialItem: string | null;
}) {
    const [severity, setSeverity] = useState<SeverityFilter>('all');
    const [rule, setRule] = useState<string | null>(null);
    const [item, setItem] = useState<string | null>(initialItem);
    const [filter, setFilter] = useState('');
    const layout = useDefaultLayout({ id: 'forge:lint' });
    const query = filter.trim().toLowerCase();
    const source = item ? report.items[item] : report;
    const scope =
        (severity === 'ignored' ? source?.ignored : source?.violations) ?? [];
    const violations = scope.filter(
        (violation) =>
            (severity === 'all' || violation.severity === severity) &&
            (!rule || violation.rule === rule) &&
            (!query ||
                `${violation.file} ${violation.message} ${violation.snippet}`
                    .toLowerCase()
                    .includes(query)),
    );
    const items = Object.entries(report.items)
        .filter(([, result]) => result.violations.length > 0)
        .sort(
            ([, a], [, b]) =>
                b.errorCount - a.errorCount || b.warningCount - a.warningCount,
        );
    const itemCount = Object.keys(report.items).length;
    const cleanCount = itemCount - items.length;

    if (report.violations.length === 0) {
        return (
            <div className="flex h-full scrollbar-thin flex-col overflow-y-auto">
                <EmptyState
                    icon={CircleCheckIcon}
                    title="Nothing hard-coded"
                    description={
                        itemCount > 0
                            ? `All ${itemCount} items of ${report.registry} read their values from tokens.`
                            : 'Every value in this code reads from a token.'
                    }
                />
                <IgnoredViolations violations={report.ignored} />
            </div>
        );
    }

    const severities: [SeverityFilter, string, number][] = [
        ['all', 'All', report.violations.length],
        ['error', 'Errors', report.errorCount],
        ['warning', 'Warnings', report.warningCount],
        ...(report.ignoredCount > 0
            ? [
                  ['ignored', 'Ignored', report.ignoredCount] as [
                      SeverityFilter,
                      string,
                      number,
                  ],
              ]
            : []),
    ];

    return (
        <ResizablePanelGroup
            defaultLayout={layout.defaultLayout}
            onLayoutChanged={layout.onLayoutChanged}
        >
            <ResizablePanel
                id="facets"
                defaultSize="22%"
                minSize="15%"
                maxSize="40%"
                groupResizeBehavior="preserve-pixel-size"
            >
                <Facet title="Severity">
                    {severities.map(([value, label, count]) => (
                        <FacetRow
                            key={value}
                            label={label}
                            isActive={severity === value}
                            onClick={() => {
                                setSeverity(value);
                                setRule(null);
                            }}
                        >
                            {count}
                        </FacetRow>
                    ))}
                </Facet>
                <Facet title="Rule">
                    {ruleCounts(scope).map((entry) => (
                        <FacetRow
                            key={entry.rule}
                            mono
                            label={entry.rule}
                            isActive={rule === entry.rule}
                            onClick={() =>
                                setRule(rule === entry.rule ? null : entry.rule)
                            }
                        >
                            {entry.count}
                        </FacetRow>
                    ))}
                </Facet>
                <Facet title="Item">
                    {items.map(([name, result]) => (
                        <FacetRow
                            key={name}
                            mono
                            label={name}
                            isActive={item === name}
                            onClick={() => setItem(item === name ? null : name)}
                        >
                            <LintStatus lint={result} compact />
                        </FacetRow>
                    ))}
                    {cleanCount > 0 && (
                        <li className="flex h-6 items-center gap-1.5 px-3 text-xs text-muted-foreground">
                            <CircleCheckIcon className="size-3.5 text-success" />
                            {cleanCount} clean
                        </li>
                    )}
                </Facet>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel
                id="violations"
                minSize="40%"
                style={{ overflow: 'hidden' }}
            >
                <div className="flex h-full flex-col">
                    <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border px-2 text-xs">
                        <FilterInput
                            value={filter}
                            onValueChange={setFilter}
                            label="Filter by file, message or code"
                            className="w-72"
                        />
                        <span className="text-muted-foreground tabular-nums">
                            {violations.length} of {scope.length}
                        </span>
                        {item && (
                            <Link
                                href={urls.item(report.registry, item)}
                                className="ml-auto rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                            >
                                Open <span className="font-mono">{item}</span>
                            </Link>
                        )}
                    </div>
                    <div className="min-h-0 flex-1 scrollbar-thin overflow-y-auto">
                        {violations.length > 0 ? (
                            <ViolationList violations={violations} />
                        ) : (
                            <EmptyState
                                icon={FilterXIcon}
                                title="No violation matches these filters"
                                description="Loosen a filter to see the rest of the report."
                            >
                                <Button
                                    variant="outline"
                                    size="xs"
                                    onClick={() => {
                                        setSeverity('all');
                                        setRule(null);
                                        setItem(null);
                                        setFilter('');
                                    }}
                                >
                                    Clear filters
                                </Button>
                            </EmptyState>
                        )}
                    </div>
                </div>
            </ResizablePanel>
        </ResizablePanelGroup>
    );
}

export default function LintIndex({
    reports,
}: {
    reports: RegistryLintReport[];
}) {
    const { url } = usePage();
    const requested = queryParam(url, 'registry');
    const [active, setActive] = useState(
        reports.find((report) => report.registry === requested)?.registry ??
            reports[0]?.registry,
    );

    if (reports.length === 0) {
        return (
            <div className="flex h-full">
                <Head title="Lint" />
                <EmptyState
                    icon={ListChecksIcon}
                    title="Nothing to lint"
                    description="Reports appear here once a registry exists."
                />
            </div>
        );
    }

    return (
        <Tabs
            value={active}
            onValueChange={(next: string) => setActive(next)}
            className="h-full gap-0"
        >
            <Head title="Lint" />
            <h1 className="sr-only">Lint report</h1>
            <PanelTabsList>
                {reports.map((report) => (
                    <PanelTab
                        key={report.registry}
                        value={report.registry}
                        className="font-mono"
                    >
                        {report.registry}
                        <LintStatus lint={report} compact />
                    </PanelTab>
                ))}
            </PanelTabsList>
            {reports.map((report) => (
                <TabsContent
                    key={report.registry}
                    value={report.registry}
                    className="min-h-0"
                >
                    <ReportView
                        report={report}
                        initialItem={queryParam(url, 'item')}
                    />
                </TabsContent>
            ))}
        </Tabs>
    );
}
