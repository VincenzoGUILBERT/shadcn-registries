import {
    ArchiveIcon,
    ArrowLeftIcon,
    ChevronDownIcon,
    ClockIcon,
    CopyIcon,
    GitForkIcon,
    MinusIcon,
    PlusIcon,
    RocketIcon,
    SearchIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    ButtonGroup,
    ButtonGroupSeparator,
    ButtonGroupText,
} from '@/registry/base/ui/button-group';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/registry/base/ui/dropdown-menu';
import { Input } from '@/registry/base/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/registry/base/ui/select';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    orientation?: 'horizontal' | 'vertical';
    variant?: ComponentProps<typeof Button>['variant'];
    size?: 'default' | 'sm' | 'lg';
    text?: boolean;
    disabled?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { orientation, text, ...button } = props as PlaygroundProps;
    const separator = button.variant !== 'outline' && (
        <ButtonGroupSeparator
            orientation={orientation === 'vertical' ? 'horizontal' : 'vertical'}
        />
    );

    return (
        <ButtonGroup orientation={orientation} aria-label="Conversation">
            {text && <ButtonGroupText>3 selected</ButtonGroupText>}
            <Button {...button}>Archive</Button>
            {separator}
            <Button {...button}>Report</Button>
            {separator}
            <Button {...button}>Snooze</Button>
        </ButtonGroup>
    );
}

function Zoom() {
    const [zoom, setZoom] = useState(100);

    return (
        <ButtonGroup aria-label="Zoom">
            <Button
                variant="outline"
                size="icon"
                aria-label="Zoom out"
                disabled={zoom <= 50}
                onClick={() => setZoom(zoom - 25)}
            >
                <MinusIcon />
            </Button>
            <ButtonGroupText className="w-16 justify-center tabular-nums">
                {zoom}%
            </ButtonGroupText>
            <Button
                variant="outline"
                size="icon"
                aria-label="Zoom in"
                disabled={zoom >= 200}
                onClick={() => setZoom(zoom + 25)}
            >
                <PlusIcon />
            </Button>
        </ButtonGroup>
    );
}

const currencies = [
    { value: 'eur', label: 'EUR' },
    { value: 'usd', label: 'USD' },
    { value: 'gbp', label: 'GBP' },
];

export const examples: DemoExample[] = [
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex flex-wrap items-center gap-6">
                {(['sm', 'default', 'lg'] as const).map((size) => (
                    <ButtonGroup key={size} aria-label={`Period, ${size}`}>
                        <Button variant="outline" size={size}>
                            Day
                        </Button>
                        <Button variant="outline" size={size}>
                            Week
                        </Button>
                        <Button variant="outline" size={size}>
                            Month
                        </Button>
                    </ButtonGroup>
                ))}
            </div>
        ),
    },
    {
        name: 'split-button',
        title: 'Split button',
        description: 'A main action with its alternatives in a menu.',
        render: () => (
            <ButtonGroup>
                <Button>
                    <RocketIcon data-icon="inline-start" />
                    Publish
                </Button>
                <ButtonGroupSeparator />
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button size="icon" aria-label="More options" />
                        }
                    >
                        <ChevronDownIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem>
                            <ClockIcon />
                            Schedule release
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <CopyIcon />
                            Save as draft
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </ButtonGroup>
        ),
    },
    {
        name: 'vertical',
        title: 'Vertical',
        render: () => (
            <ButtonGroup orientation="vertical" aria-label="Zoom">
                <Button variant="outline" size="icon" aria-label="Zoom in">
                    <PlusIcon />
                </Button>
                <Button variant="outline" size="icon" aria-label="Zoom out">
                    <MinusIcon />
                </Button>
            </ButtonGroup>
        ),
    },
    {
        name: 'with-text',
        title: 'With text',
        description: 'Text segments hold a value or a unit.',
        render: () => (
            <div className="flex flex-wrap items-center gap-6">
                <Zoom />
                <ButtonGroup>
                    <Button variant="outline">
                        <GitForkIcon data-icon="inline-start" />
                        Fork
                    </Button>
                    <ButtonGroupText className="tabular-nums">
                        182
                    </ButtonGroupText>
                </ButtonGroup>
            </div>
        ),
    },
    {
        name: 'with-fields',
        title: 'With fields',
        render: () => (
            <div className="grid w-full max-w-sm gap-4">
                <ButtonGroup className="w-full">
                    <Input
                        aria-label="Search the changelog"
                        placeholder="Search the changelog"
                    />
                    <Button variant="outline" size="icon" aria-label="Search">
                        <SearchIcon />
                    </Button>
                </ButtonGroup>
                <ButtonGroup className="w-full">
                    <Select items={currencies} defaultValue="eur">
                        <SelectTrigger aria-label="Currency">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {currencies.map((currency) => (
                                <SelectItem
                                    key={currency.value}
                                    value={currency.value}
                                >
                                    {currency.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Input
                        aria-label="Amount"
                        inputMode="decimal"
                        defaultValue="240.00"
                    />
                    <Button variant="outline">Send</Button>
                </ButtonGroup>
            </div>
        ),
    },
    {
        name: 'toolbar',
        title: 'Toolbar',
        description: 'Nested groups are spaced apart.',
        render: () => (
            <ButtonGroup aria-label="Message actions">
                <ButtonGroup>
                    <Button variant="outline" size="icon" aria-label="Go back">
                        <ArrowLeftIcon />
                    </Button>
                </ButtonGroup>
                <ButtonGroup>
                    <Button variant="outline">
                        <ArchiveIcon data-icon="inline-start" />
                        Archive
                    </Button>
                    <Button variant="outline">Mark as read</Button>
                    <Button variant="outline" disabled>
                        Assign
                    </Button>
                </ButtonGroup>
            </ButtonGroup>
        ),
    },
];
