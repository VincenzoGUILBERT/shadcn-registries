import {
    CircleCheckIcon,
    CircleDashedIcon,
    CircleDotIcon,
    CircleXIcon,
} from 'lucide-react';

import { Button } from '@/registry/base/ui/button';
import { Label } from '@/registry/base/ui/label';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
} from '@/registry/base/ui/select';
import type { DemoExample } from '@/types/registry';

const regions = [
    { value: 'eu-west', label: 'Paris' },
    { value: 'eu-central', label: 'Frankfurt' },
    { value: 'us-east', label: 'Virginia' },
    { value: 'us-west', label: 'Oregon' },
    { value: 'ap-south', label: 'Mumbai' },
];

interface PlaygroundProps {
    size?: 'sm' | 'default';
    placeholder?: string;
    alignItemWithTrigger?: boolean;
    disabled?: boolean;
    invalid?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { size, placeholder, alignItemWithTrigger, disabled, invalid } =
        props as PlaygroundProps;

    return (
        <Select items={regions} disabled={disabled}>
            <SelectTrigger
                size={size}
                aria-label="Region"
                aria-invalid={invalid || undefined}
                className="w-48"
            >
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={alignItemWithTrigger}>
                <SelectGroup>
                    {regions.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                            {label}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
}

const statuses = [
    { value: 'backlog', label: 'Backlog', icon: CircleDashedIcon },
    { value: 'progress', label: 'In progress', icon: CircleDotIcon },
    { value: 'done', label: 'Done', icon: CircleCheckIcon },
    { value: 'cancelled', label: 'Cancelled', icon: CircleXIcon },
].map(({ icon: Icon, label, ...status }) => ({
    ...status,
    label: (
        <span className="flex items-center gap-2">
            <Icon className="text-muted-foreground" />
            {label}
        </span>
    ),
}));

const weights = {
    regular: 'Regular',
    medium: 'Medium',
    bold: 'Bold',
    mono: 'Mono',
    'mono-bold': 'Mono bold',
};

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const hours = Array.from(
    { length: 24 },
    (_, hour) => `${String(hour).padStart(2, '0')}:00`,
);

export const examples: DemoExample[] = [
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                {(['sm', 'default'] as const).map((size) => (
                    <Select
                        key={size}
                        items={regions}
                        defaultValue="eu-central"
                    >
                        <SelectTrigger
                            size={size}
                            aria-label={`Region ${size}`}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {regions.map(({ value, label }) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                ))}
            </div>
        ),
    },
    {
        name: 'groups',
        title: 'Groups',
        render: () => (
            <Select items={weights} defaultValue="medium">
                <SelectTrigger className="w-44" aria-label="Font weight">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectLabel>Inter</SelectLabel>
                        <SelectItem value="regular">Regular</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="bold">Bold</SelectItem>
                    </SelectGroup>
                    <SelectSeparator />
                    <SelectGroup>
                        <SelectLabel>JetBrains Mono</SelectLabel>
                        <SelectItem value="mono">Mono</SelectItem>
                        <SelectItem value="mono-bold" disabled>
                            Mono bold
                        </SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
        ),
    },
    {
        name: 'with-icon',
        title: 'With icons',
        description: 'Labels can be elements: the trigger shows the same one.',
        render: () => (
            <Select items={statuses} defaultValue="progress">
                <SelectTrigger className="w-44" aria-label="Status">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                        {statuses.map(({ value, label }) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>
        ),
    },
    {
        name: 'multiple',
        title: 'Multiple values',
        render: () => (
            <Select multiple defaultValue={['Monday', 'Thursday']}>
                <SelectTrigger className="w-56" aria-label="Office days">
                    <SelectValue>
                        {(value: string[]) =>
                            value.length > 2
                                ? `${value.length} days`
                                : value.join(', ') || 'No office days'
                        }
                    </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                        {days.map((day) => (
                            <SelectItem key={day} value={day}>
                                {day}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>
        ),
    },
    {
        name: 'states',
        title: 'States',
        description: 'Disabled and invalid.',
        render: () => (
            <div className="grid w-full max-w-md gap-4 sm:grid-cols-2">
                <div className="grid content-start gap-2">
                    <Label htmlFor="select-demo-plan">Plan</Label>
                    <Select disabled defaultValue="Team">
                        <SelectTrigger id="select-demo-plan" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                        Managed by your organisation.
                    </p>
                </div>
                <div className="grid content-start gap-2">
                    <Label htmlFor="select-demo-region">Region</Label>
                    <Select items={regions}>
                        <SelectTrigger
                            id="select-demo-region"
                            aria-invalid
                            className="w-full"
                        >
                            <SelectValue placeholder="Select a region" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {regions.map(({ value, label }) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    <p className="text-sm text-destructive">
                        Choose where to store your data.
                    </p>
                </div>
            </div>
        ),
    },
    {
        name: 'schedule',
        title: 'Schedule',
        description: 'Long lists scroll, with arrows at both ends.',
        render: () => (
            <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={(event) => event.preventDefault()}
            >
                {[
                    { id: 'from', label: 'From', value: '09:00' },
                    { id: 'to', label: 'To', value: '17:00' },
                ].map((field) => (
                    <div key={field.id} className="grid gap-2">
                        <Label htmlFor={`select-demo-${field.id}`}>
                            {field.label}
                        </Label>
                        <Select name={field.id} defaultValue={field.value}>
                            <SelectTrigger
                                id={`select-demo-${field.id}`}
                                className="w-28 tabular-nums"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="tabular-nums">
                                <SelectGroup>
                                    {hours.map((hour) => (
                                        <SelectItem key={hour} value={hour}>
                                            {hour}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                ))}
                <Button type="submit">Set quiet hours</Button>
            </form>
        ),
    },
];
