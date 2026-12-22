import { Badge } from '@/registry/base/ui/badge';
import { ScrollArea, ScrollBar } from '@/registry/base/ui/scroll-area';
import { Separator } from '@/registry/base/ui/separator';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    orientation?: 'vertical' | 'horizontal';
    items?: number;
}

const EMPTY_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

export default function Demo(props: Record<string, unknown>) {
    const { orientation, items = 24 } = props as PlaygroundProps;
    const versions = Array.from(
        { length: items },
        (_, index) => `v2.${items - index}.0`,
    );

    if (orientation === 'horizontal') {
        return (
            <ScrollArea className="w-full max-w-md rounded-lg border">
                <div className="flex w-max gap-2 p-4">
                    {versions.map((version) => (
                        <Badge key={version} variant="outline">
                            {version}
                        </Badge>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        );
    }

    return (
        <ScrollArea className="h-72 w-56 rounded-lg border">
            <div className="p-4 text-sm">
                <p className="mb-3 font-medium">Releases</p>
                {versions.map((version) => (
                    <div key={version}>
                        <p className="font-mono text-xs">{version}</p>
                        <Separator className="my-2" />
                    </div>
                ))}
            </div>
        </ScrollArea>
    );
}

const posts = [
    {
        title: 'Token tiers',
        author: 'Ada',
        gradient: 'from-chart-1 to-chart-3',
    },
    { title: 'Presets', author: 'Grace', gradient: 'from-chart-2 to-chart-4' },
    { title: 'Linting', author: 'Alan', gradient: 'from-chart-3 to-chart-5' },
    { title: 'Drafts', author: 'Barbara', gradient: 'from-chart-4 to-chart-1' },
    { title: 'Namespaces', author: 'Ken', gradient: 'from-chart-5 to-chart-2' },
    {
        title: 'Playground',
        author: 'Margaret',
        gradient: 'from-chart-1 to-chart-5',
    },
];

const log = [
    ['09:41:02', 'info', 'Reading resources/js/registry/base'],
    ['09:41:02', 'info', 'Compiled 63 items'],
    ['09:41:03', 'info', 'Validated registry.json'],
    ['09:41:03', 'warn', 'sidebar: 1 unused token'],
    ['09:41:03', 'info', 'Wrote public/r/base/button.json'],
    ['09:41:03', 'info', 'Wrote public/r/base/card.json'],
    [
        '09:41:03',
        'info',
        'Wrote public/r/base/dialog.json with 9 component tokens and 1 dependency',
    ],
    ['09:41:04', 'info', 'Wrote public/r/base/input.json'],
    [
        '09:41:04',
        'info',
        'Wrote public/r/base/sidebar.json with 12 component tokens and 7 dependencies',
    ],
    ['09:41:04', 'info', 'Wrote public/r/base/table.json'],
    ['09:41:04', 'info', 'Wrote public/r/base/tabs.json'],
    ['09:41:05', 'info', 'Done in 2.8 s'],
];

const timeZones = [
    {
        region: 'Americas',
        zones: [
            'Anchorage',
            'Bogotá',
            'Chicago',
            'Denver',
            'New York',
            'São Paulo',
        ],
    },
    {
        region: 'Europe',
        zones: ['Athens', 'Berlin', 'Lisbon', 'London', 'Paris', 'Warsaw'],
    },
    {
        region: 'Asia',
        zones: ['Bangkok', 'Dubai', 'Kolkata', 'Seoul', 'Singapore', 'Tokyo'],
    },
];

export const examples: DemoExample[] = [
    {
        name: 'grouped-list',
        title: 'Grouped list',
        description: 'Group headings stick while their entries scroll.',
        render: () => (
            <ScrollArea className="h-64 w-full max-w-xs rounded-lg border">
                {timeZones.map(({ region, zones }) => (
                    <section key={region} className="text-sm">
                        <h3 className="sticky top-0 border-b bg-muted px-4 py-1.5 text-xs font-medium text-muted-foreground">
                            {region}
                        </h3>
                        <ul className="p-2">
                            {zones.map((zone) => (
                                <li key={zone} className="px-2 py-1.5">
                                    {zone}
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </ScrollArea>
        ),
    },
    {
        name: 'horizontal',
        title: 'Horizontal',
        description: 'Add a second ScrollBar for the horizontal axis.',
        render: () => (
            <ScrollArea className="w-full max-w-lg rounded-lg border">
                <div className="flex w-max gap-4 p-4">
                    {posts.map(({ title, author, gradient }) => (
                        <figure key={title} className="grid w-36 gap-2">
                            <img
                                alt=""
                                src={EMPTY_IMAGE}
                                className={`aspect-3/4 w-full rounded-md bg-linear-to-br object-cover ${gradient}`}
                            />
                            <figcaption className="text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">
                                    {title}
                                </span>{' '}
                                by {author}
                            </figcaption>
                        </figure>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        ),
    },
    {
        name: 'both-axes',
        title: 'Both axes',
        description: 'Build output that is too long and too wide.',
        render: () => (
            <ScrollArea className="h-48 w-full max-w-md rounded-lg border bg-muted/50">
                <div className="w-max p-4 font-mono text-xs leading-relaxed">
                    {log.map(([time, level, message], index) => (
                        <div key={index} className="flex gap-3">
                            <span className="text-muted-foreground">
                                {time}
                            </span>
                            <span
                                data-level={level}
                                className="text-muted-foreground data-[level=warn]:text-warning"
                            >
                                {level}
                            </span>
                            <span>{message}</span>
                        </div>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        ),
    },
];
