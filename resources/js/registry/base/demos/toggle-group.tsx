import {
    AlignCenterIcon,
    AlignLeftIcon,
    AlignRightIcon,
    BoldIcon,
    ItalicIcon,
    LayoutGridIcon,
    ListIcon,
    MonitorIcon,
    MoonIcon,
    SmartphoneIcon,
    SunIcon,
    TabletIcon,
    UnderlineIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

import { Badge } from '@/registry/base/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/registry/base/ui/toggle-group';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const rest = props as ComponentProps<typeof ToggleGroup>;

    return (
        <ToggleGroup
            key={String(rest.multiple)}
            aria-label="Text style"
            defaultValue={['bold']}
            {...rest}
        >
            <ToggleGroupItem value="bold">
                <BoldIcon data-icon="inline-start" />
                Bold
            </ToggleGroupItem>
            <ToggleGroupItem value="italic">
                <ItalicIcon data-icon="inline-start" />
                Italic
            </ToggleGroupItem>
            <ToggleGroupItem value="underline">
                <UnderlineIcon data-icon="inline-start" />
                Underline
            </ToggleGroupItem>
        </ToggleGroup>
    );
}

const registries = [
    { name: '@base', items: 63 },
    { name: '@glass', items: 18 },
    { name: '@motion', items: 24 },
    { name: '@charts', items: 9 },
];

function ViewSwitcher() {
    const [view, setView] = useState('grid');

    return (
        <div className="grid w-full max-w-sm gap-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Registries</span>
                <ToggleGroup
                    aria-label="View"
                    variant="outline"
                    size="sm"
                    spacing={0}
                    value={[view]}
                    onValueChange={([next]) => next && setView(String(next))}
                >
                    <ToggleGroupItem value="grid" aria-label="Grid">
                        <LayoutGridIcon />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="list" aria-label="List">
                        <ListIcon />
                    </ToggleGroupItem>
                </ToggleGroup>
            </div>
            <ul
                className={
                    view === 'grid'
                        ? 'grid grid-cols-2 gap-3'
                        : 'divide-y rounded-lg border'
                }
            >
                {registries.map((registry) => (
                    <li
                        key={registry.name}
                        className={`flex items-center justify-between p-3 ${view === 'grid' ? 'rounded-lg border' : ''}`}
                    >
                        <span className="font-mono text-sm">
                            {registry.name}
                        </span>
                        <Badge variant="secondary" className="tabular-nums">
                            {registry.items}
                        </Badge>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        render: () => (
            <div className="flex flex-wrap items-center gap-6">
                {(['default', 'outline'] as const).map((variant) => (
                    <ToggleGroup
                        key={variant}
                        variant={variant}
                        aria-label={`Alignment, ${variant}`}
                        defaultValue={['left']}
                    >
                        <ToggleGroupItem value="left" aria-label="Align left">
                            <AlignLeftIcon />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="center" aria-label="Centre">
                            <AlignCenterIcon />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="right" aria-label="Align right">
                            <AlignRightIcon />
                        </ToggleGroupItem>
                    </ToggleGroup>
                ))}
            </div>
        ),
    },
    {
        name: 'joined',
        title: 'Joined',
        description: 'spacing={0} merges the borders into one control.',
        render: () => (
            <div className="flex flex-wrap items-center gap-6">
                {(['sm', 'default', 'lg'] as const).map((size) => (
                    <ToggleGroup
                        key={size}
                        variant="outline"
                        size={size}
                        spacing={0}
                        aria-label={`Preview width, ${size}`}
                        defaultValue={['tablet']}
                    >
                        <ToggleGroupItem value="phone" aria-label="Phone">
                            <SmartphoneIcon />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="tablet" aria-label="Tablet">
                            <TabletIcon />
                        </ToggleGroupItem>
                        <ToggleGroupItem value="desktop" aria-label="Desktop">
                            <MonitorIcon />
                        </ToggleGroupItem>
                    </ToggleGroup>
                ))}
            </div>
        ),
    },
    {
        name: 'multiple',
        title: 'Multiple selection',
        render: () => (
            <ToggleGroup
                multiple
                variant="outline"
                aria-label="Issue labels"
                defaultValue={['bug', 'tokens']}
                className="flex-wrap"
            >
                <ToggleGroupItem value="bug">Bug</ToggleGroupItem>
                <ToggleGroupItem value="tokens">Tokens</ToggleGroupItem>
                <ToggleGroupItem value="docs">Docs</ToggleGroupItem>
                <ToggleGroupItem value="a11y">Accessibility</ToggleGroupItem>
            </ToggleGroup>
        ),
    },
    {
        name: 'vertical',
        title: 'Vertical',
        render: () => (
            <ToggleGroup
                orientation="vertical"
                variant="outline"
                spacing={0}
                aria-label="Theme"
                defaultValue={['light']}
            >
                <ToggleGroupItem value="light">
                    <SunIcon data-icon="inline-start" />
                    Light
                </ToggleGroupItem>
                <ToggleGroupItem value="dark">
                    <MoonIcon data-icon="inline-start" />
                    Dark
                </ToggleGroupItem>
                <ToggleGroupItem value="system">
                    <MonitorIcon data-icon="inline-start" />
                    System
                </ToggleGroupItem>
            </ToggleGroup>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled',
        description: 'The whole group, or a single item.',
        render: () => (
            <div className="flex flex-wrap items-center gap-6">
                <ToggleGroup
                    disabled
                    variant="outline"
                    aria-label="Period, locked"
                    defaultValue={['week']}
                >
                    <ToggleGroupItem value="day">Day</ToggleGroupItem>
                    <ToggleGroupItem value="week">Week</ToggleGroupItem>
                </ToggleGroup>
                <ToggleGroup
                    variant="outline"
                    aria-label="Period"
                    defaultValue={['week']}
                >
                    <ToggleGroupItem value="day">Day</ToggleGroupItem>
                    <ToggleGroupItem value="week">Week</ToggleGroupItem>
                    <ToggleGroupItem value="year" disabled>
                        Year
                    </ToggleGroupItem>
                </ToggleGroup>
            </div>
        ),
    },
    {
        name: 'view-switcher',
        title: 'View switcher',
        description: 'Controlled: one option always stays selected.',
        render: () => <ViewSwitcher />,
    },
];
