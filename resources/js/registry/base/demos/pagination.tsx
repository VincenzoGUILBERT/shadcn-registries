import {
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronsLeftIcon,
    ChevronsRightIcon,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/registry/base/ui/pagination';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    page?: number;
    pages?: number;
    previousNext?: boolean;
}

/** First, last, and the neighbours of the current page; null marks a gap. */
function visiblePages(current: number, count: number): (number | null)[] {
    const kept = Array.from({ length: count }, (_, index) => index + 1).filter(
        (page) => page === 1 || page === count || Math.abs(page - current) <= 1,
    );

    return kept.flatMap((page, index) =>
        index > 0 && page - kept[index - 1] > 1 ? [null, page] : [page],
    );
}

function PageLinks({
    initialPage,
    pages,
    previousNext = true,
}: {
    initialPage: number;
    pages: number;
    previousNext?: boolean;
}) {
    const [page, setPage] = useState(Math.min(initialPage, pages));
    const goTo = (target: number) => (event: React.MouseEvent) => {
        event.preventDefault();
        setPage(Math.min(Math.max(target, 1), pages));
    };

    return (
        <Pagination>
            <PaginationContent>
                {previousNext && (
                    <PaginationItem>
                        <PaginationPrevious
                            href="#previous"
                            onClick={goTo(page - 1)}
                        />
                    </PaginationItem>
                )}
                {visiblePages(page, pages).map((target, index) => (
                    <PaginationItem key={target ?? `gap-${index}`}>
                        {target === null ? (
                            <PaginationEllipsis />
                        ) : (
                            <PaginationLink
                                href={`#page-${target}`}
                                isActive={target === page}
                                onClick={goTo(target)}
                            >
                                {target}
                            </PaginationLink>
                        )}
                    </PaginationItem>
                ))}
                {previousNext && (
                    <PaginationItem>
                        <PaginationNext href="#next" onClick={goTo(page + 1)} />
                    </PaginationItem>
                )}
            </PaginationContent>
        </Pagination>
    );
}

export default function Demo(props: Record<string, unknown>) {
    const { page = 1, pages = 1, previousNext } = props as PlaygroundProps;

    return (
        <PageLinks
            key={`${page}-${pages}`}
            initialPage={page}
            pages={pages}
            previousNext={previousNext}
        />
    );
}

function TableFooterPagination() {
    const pageSize = 25;
    const total = 312;
    const last = Math.ceil(total / pageSize);
    const [page, setPage] = useState(3);

    return (
        <div className="flex w-full max-w-lg flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2 text-sm">
            <span className="text-muted-foreground tabular-nums">
                {(page - 1) * pageSize + 1} to{' '}
                {Math.min(page * pageSize, total)} of {total} orders
            </span>
            <Pagination className="mx-0 w-auto">
                <PaginationContent>
                    {[
                        {
                            label: 'First page',
                            icon: ChevronsLeftIcon,
                            target: 1,
                        },
                        {
                            label: 'Previous page',
                            icon: ChevronLeftIcon,
                            target: page - 1,
                        },
                        {
                            label: 'Next page',
                            icon: ChevronRightIcon,
                            target: page + 1,
                        },
                        {
                            label: 'Last page',
                            icon: ChevronsRightIcon,
                            target: last,
                        },
                    ].map(({ label, icon: Icon, target }) => (
                        <PaginationItem key={label}>
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label={label}
                                disabled={
                                    target < 1 ||
                                    target > last ||
                                    target === page
                                }
                                onClick={() => setPage(target)}
                            >
                                <Icon />
                            </Button>
                        </PaginationItem>
                    ))}
                </PaginationContent>
            </Pagination>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'short',
        title: 'Few pages',
        description: 'No ellipsis while every page fits.',
        render: () => <PageLinks initialPage={2} pages={3} />,
    },
    {
        name: 'numbers-only',
        title: 'Numbers only',
        description: 'Gaps move with the current page. Try one of the numbers.',
        render: () => (
            <PageLinks initialPage={9} pages={24} previousNext={false} />
        ),
    },
    {
        name: 'older-newer',
        title: 'Older and newer',
        description: 'Custom labels, without page numbers.',
        render: () => (
            <Pagination className="max-w-md">
                <PaginationContent className="w-full justify-between">
                    <PaginationItem>
                        <PaginationPrevious href="#older" text="Older posts" />
                    </PaginationItem>
                    <PaginationItem>
                        <PaginationNext href="#newer" text="Newer posts" />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        ),
    },
    {
        name: 'table-footer',
        title: 'Table footer',
        description: 'Icon buttons and a row count under a data table.',
        render: () => <TableFooterPagination />,
    },
];
