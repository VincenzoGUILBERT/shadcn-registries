import {
    ArrowDownIcon,
    ArrowUpIcon,
    CommandIcon,
    CornerDownLeftIcon,
    SearchIcon,
} from 'lucide-react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/registry/base/ui/input-group';
import { Kbd, KbdGroup } from '@/registry/base/ui/kbd';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/registry/base/ui/tooltip';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { children, second } = props as {
        children?: string;
        second?: string;
    };

    return (
        <KbdGroup>
            <Kbd>{children}</Kbd>
            {second && <Kbd>{second}</Kbd>}
        </KbdGroup>
    );
}

const shortcuts = [
    { action: 'Open the command palette', keys: ['Ctrl', 'K'] },
    { action: 'Switch theme', keys: ['Ctrl', 'Shift', 'L'] },
    { action: 'Next component', keys: ['J'] },
    { action: 'Previous component', keys: ['K'] },
    { action: 'Close the panel', keys: ['Esc'] },
];

export const examples: DemoExample[] = [
    {
        name: 'keys',
        title: 'Keys',
        description: 'Characters, named keys and icons.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Kbd>K</Kbd>
                <Kbd>Esc</Kbd>
                <Kbd>Shift</Kbd>
                <Kbd>
                    <CommandIcon aria-label="Command" />
                </Kbd>
                <Kbd>
                    <CornerDownLeftIcon aria-label="Enter" />
                </Kbd>
            </div>
        ),
    },
    {
        name: 'in-text',
        title: 'In a sentence',
        render: () => (
            <p className="max-w-sm text-sm text-muted-foreground">
                Move with{' '}
                <KbdGroup>
                    <Kbd>
                        <ArrowUpIcon aria-label="Up" />
                    </Kbd>
                    <Kbd>
                        <ArrowDownIcon aria-label="Down" />
                    </Kbd>
                </KbdGroup>{' '}
                and open the selected component with <Kbd>Enter</Kbd>.
            </p>
        ),
    },
    {
        name: 'in-controls',
        title: 'In controls',
        render: () => (
            <div className="flex w-full max-w-md flex-wrap items-center gap-3">
                <InputGroup className="flex-1">
                    <InputGroupInput
                        aria-label="Search tokens"
                        placeholder="Search tokens"
                    />
                    <InputGroupAddon>
                        <SearchIcon />
                    </InputGroupAddon>
                    <InputGroupAddon align="inline-end">
                        <Kbd>/</Kbd>
                    </InputGroupAddon>
                </InputGroup>
                <Button variant="outline">
                    Save
                    <KbdGroup data-icon="inline-end">
                        <Kbd>Ctrl</Kbd>
                        <Kbd>S</Kbd>
                    </KbdGroup>
                </Button>
            </div>
        ),
    },
    {
        name: 'in-tooltip',
        title: 'In a tooltip',
        description: 'Colours invert to stay readable. Hover to see it.',
        render: () => (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger render={<Button variant="outline" />}>
                        Duplicate
                    </TooltipTrigger>
                    <TooltipContent>
                        Duplicate component
                        <KbdGroup>
                            <Kbd>Ctrl</Kbd>
                            <Kbd>D</Kbd>
                        </KbdGroup>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        ),
    },
    {
        name: 'shortcut-list',
        title: 'Shortcut list',
        render: () => (
            <Card size="sm" className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Keyboard shortcuts</CardTitle>
                </CardHeader>
                <CardContent className="gap-0">
                    <dl className="divide-y">
                        {shortcuts.map((shortcut) => (
                            <div
                                key={shortcut.action}
                                className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0"
                            >
                                <dt>{shortcut.action}</dt>
                                <dd>
                                    <KbdGroup>
                                        {shortcut.keys.map((key) => (
                                            <Kbd key={key}>{key}</Kbd>
                                        ))}
                                    </KbdGroup>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </CardContent>
            </Card>
        ),
    },
];
