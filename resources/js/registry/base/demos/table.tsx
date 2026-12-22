import { ArrowDownIcon, ArrowUpIcon, EllipsisIcon } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import { Checkbox } from '@/registry/base/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/registry/base/ui/dropdown-menu';
import { Input } from '@/registry/base/ui/input';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/registry/base/ui/table';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    caption?: string;
    footer?: boolean;
    selected?: boolean;
}

const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

const invoices = [
    { id: 'INV-2041', customer: 'Northwind', method: 'Card', amount: 250 },
    { id: 'INV-2042', customer: 'Globex', method: 'Transfer', amount: 1180 },
    { id: 'INV-2043', customer: 'Initech', method: 'Card', amount: 96 },
    { id: 'INV-2044', customer: 'Umbra', method: 'Direct debit', amount: 430 },
];

const total = invoices.reduce((sum, { amount }) => sum + amount, 0);

export default function Demo(props: Record<string, unknown>) {
    const { caption, footer, selected } = props as PlaygroundProps;

    return (
        <div className="w-full max-w-lg">
            <Table>
                {caption && <TableCaption>{caption}</TableCaption>}
                <TableHeader>
                    <TableRow>
                        <TableHead>Invoice</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {invoices.map(({ id, customer, method, amount }, index) => (
                        <TableRow
                            key={id}
                            data-state={
                                selected && index === 1 ? 'selected' : undefined
                            }
                        >
                            <TableCell className="font-medium">{id}</TableCell>
                            <TableCell>{customer}</TableCell>
                            <TableCell>{method}</TableCell>
                            <TableCell className="text-right tabular-nums">
                                {currency.format(amount)}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                {footer && (
                    <TableFooter>
                        <TableRow>
                            <TableCell colSpan={3}>Total</TableCell>
                            <TableCell className="text-right tabular-nums">
                                {currency.format(total)}
                            </TableCell>
                        </TableRow>
                    </TableFooter>
                )}
            </Table>
        </div>
    );
}

const deployments = [
    {
        id: 'd1',
        project: 'storefront',
        branch: 'main',
        status: 'Live',
        seconds: 48,
    },
    {
        id: 'd2',
        project: 'dashboard',
        branch: 'feat/filters',
        status: 'Building',
        seconds: 12,
    },
    { id: 'd3', project: 'docs', branch: 'main', status: 'Live', seconds: 31 },
    {
        id: 'd4',
        project: 'billing-api',
        branch: 'fix/webhooks',
        status: 'Failed',
        seconds: 95,
    },
    {
        id: 'd5',
        project: 'landing',
        branch: 'main',
        status: 'Live',
        seconds: 27,
    },
];

type SortKey = 'project' | 'seconds';

const badgeVariants = {
    Live: 'secondary',
    Building: 'outline',
    Failed: 'destructive',
} as const;

function DeploymentsTable() {
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({
        key: 'project',
        descending: false,
    });
    const [selection, setSelection] = useState<string[]>(['d2']);

    const rows = deployments
        .filter(({ project, branch }) =>
            `${project} ${branch}`.includes(query.trim().toLowerCase()),
        )
        .sort((a, b) => {
            const order =
                sort.key === 'seconds'
                    ? a.seconds - b.seconds
                    : a.project.localeCompare(b.project);

            return sort.descending ? -order : order;
        });
    const selectedRows = rows.filter(({ id }) => selection.includes(id));

    const sortHeader = (key: SortKey, label: string) => {
        const Icon =
            sort.key === key && sort.descending ? ArrowDownIcon : ArrowUpIcon;

        return (
            <Button
                variant="ghost"
                size="sm"
                className="-mx-2.5"
                onClick={() =>
                    setSort({
                        key,
                        descending: sort.key === key && !sort.descending,
                    })
                }
            >
                {label}
                <Icon
                    data-icon="inline-end"
                    className={sort.key === key ? undefined : 'opacity-0'}
                />
            </Button>
        );
    };
    const ariaSort = (key: SortKey) =>
        sort.key === key
            ? sort.descending
                ? 'descending'
                : 'ascending'
            : 'none';

    return (
        <div className="grid w-full gap-3">
            <Input
                type="search"
                aria-label="Filter deployments"
                placeholder="Filter by project or branch"
                className="max-w-xs"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
            />
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-10 pl-3">
                                <Checkbox
                                    aria-label="Select all deployments"
                                    checked={
                                        rows.length > 0 &&
                                        selectedRows.length === rows.length
                                    }
                                    onCheckedChange={(checked) =>
                                        setSelection(
                                            checked
                                                ? rows.map(({ id }) => id)
                                                : [],
                                        )
                                    }
                                />
                            </TableHead>
                            <TableHead aria-sort={ariaSort('project')}>
                                {sortHeader('project', 'Project')}
                            </TableHead>
                            <TableHead>Branch</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead
                                aria-sort={ariaSort('seconds')}
                                className="text-right"
                            >
                                {sortHeader('seconds', 'Duration')}
                            </TableHead>
                            <TableHead className="w-12">
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map(
                            ({ id, project, branch, status, seconds }) => (
                                <TableRow
                                    key={id}
                                    data-state={
                                        selection.includes(id)
                                            ? 'selected'
                                            : undefined
                                    }
                                >
                                    <TableCell className="pl-3">
                                        <Checkbox
                                            aria-label={`Select ${project}`}
                                            checked={selection.includes(id)}
                                            onCheckedChange={(checked) =>
                                                setSelection((current) =>
                                                    checked
                                                        ? [...current, id]
                                                        : current.filter(
                                                              (other) =>
                                                                  other !== id,
                                                          ),
                                                )
                                            }
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {project}
                                    </TableCell>
                                    <TableCell className="font-mono text-xs">
                                        {branch}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                badgeVariants[
                                                    status as keyof typeof badgeVariants
                                                ]
                                            }
                                        >
                                            {status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {seconds} s
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger
                                                render={
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        aria-label={`Actions for ${project}`}
                                                    />
                                                }
                                            >
                                                <EllipsisIcon />
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>
                                                    View logs
                                                </DropdownMenuItem>
                                                <DropdownMenuItem>
                                                    Redeploy
                                                </DropdownMenuItem>
                                                <DropdownMenuItem variant="destructive">
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ),
                        )}
                        {rows.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="h-24 text-center text-muted-foreground"
                                >
                                    No deployment matches this filter.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <p className="text-sm text-muted-foreground tabular-nums">
                {selectedRows.length} of {rows.length} selected
            </p>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'data-table',
        title: 'Data table',
        description: 'Filter, sort, select rows and open a menu per row.',
        render: () => <DeploymentsTable />,
    },
    {
        name: 'comparison',
        title: 'Plan comparison',
        description: 'Row headers with centred values.',
        render: () => (
            <div className="w-full max-w-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Limits</TableHead>
                            <TableHead className="text-center">Solo</TableHead>
                            <TableHead className="text-center">Team</TableHead>
                            <TableHead className="text-center">
                                Enterprise
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[
                            ['Registries', '1', '10', 'Unlimited'],
                            ['Presets', '3', '25', 'Unlimited'],
                            ['Members', '1', '20', 'Unlimited'],
                            ['Audit log', 'No', 'No', 'Yes'],
                        ].map(([name, ...values]) => (
                            <TableRow key={name}>
                                <TableHead scope="row">{name}</TableHead>
                                {values.map((value, index) => (
                                    <TableCell
                                        key={index}
                                        className="text-center text-muted-foreground"
                                    >
                                        {value}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        ),
    },
    {
        name: 'totals',
        title: 'Totals and caption',
        description: 'Footer cells reuse the columns above them.',
        render: () => (
            <div className="w-full max-w-lg">
                <Table>
                    <TableCaption>
                        Usage since the 1st of the month.
                    </TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Service</TableHead>
                            <TableHead className="text-right">
                                Requests
                            </TableHead>
                            <TableHead className="text-right">Cost</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell>Registry API</TableCell>
                            <TableCell className="text-right tabular-nums">
                                184,200
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                                $18.42
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>Previews</TableCell>
                            <TableCell className="text-right tabular-nums">
                                32,750
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                                $6.55
                            </TableCell>
                        </TableRow>
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell>Total</TableCell>
                            <TableCell className="text-right tabular-nums">
                                216,950
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                                $24.97
                            </TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>
            </div>
        ),
    },
];
