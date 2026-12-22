import { ChevronsUpDownIcon } from 'lucide-react';

import { Button } from '@/registry/base/ui/button';
import {
    Combobox,
    ComboboxChip,
    ComboboxChips,
    ComboboxChipsInput,
    ComboboxCollection,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxLabel,
    ComboboxList,
    ComboboxSeparator,
    ComboboxTrigger,
    ComboboxValue,
    useComboboxAnchor,
} from '@/registry/base/ui/combobox';
import { Label } from '@/registry/base/ui/label';
import type { DemoExample } from '@/types/registry';

const frameworks = [
    'Astro',
    'Laravel',
    'Next.js',
    'Nuxt',
    'React Router',
    'SvelteKit',
    'TanStack Start',
];

interface PlaygroundProps {
    placeholder?: string;
    showTrigger?: boolean;
    showClear?: boolean;
    autoHighlight?: boolean;
    disabled?: boolean;
    invalid?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const {
        placeholder,
        showTrigger,
        showClear,
        autoHighlight,
        disabled,
        invalid,
    } = props as PlaygroundProps;

    return (
        <Combobox
            key={String(showClear)}
            items={frameworks}
            autoHighlight={autoHighlight}
            disabled={disabled}
            defaultValue={showClear ? 'Laravel' : null}
        >
            <ComboboxInput
                aria-label="Framework"
                aria-invalid={invalid || undefined}
                placeholder={placeholder}
                showTrigger={showTrigger}
                showClear={showClear}
                disabled={disabled}
                className="w-full max-w-xs"
            />
            <ComboboxContent>
                <ComboboxEmpty>No framework found.</ComboboxEmpty>
                <ComboboxList>
                    {(item: string) => (
                        <ComboboxItem key={item} value={item}>
                            {item}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}

const topics = [
    'Accessibility',
    'Animation',
    'Dark mode',
    'Forms',
    'Performance',
    'Theming',
    'Typography',
];

function TopicChips({
    id,
    invalid,
    defaultValue,
}: {
    id: string;
    invalid?: boolean;
    defaultValue: string[];
}) {
    const anchor = useComboboxAnchor();

    return (
        <Combobox
            multiple
            autoHighlight
            items={topics}
            defaultValue={defaultValue}
        >
            <ComboboxChips ref={anchor} className="w-full">
                <ComboboxValue>
                    {(values: string[]) => (
                        <>
                            {values.map((value) => (
                                <ComboboxChip key={value} aria-label={value}>
                                    {value}
                                </ComboboxChip>
                            ))}
                            <ComboboxChipsInput
                                id={id}
                                aria-invalid={invalid || undefined}
                                placeholder={
                                    values.length ? undefined : 'Add a topic'
                                }
                            />
                        </>
                    )}
                </ComboboxValue>
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
                <ComboboxEmpty>No topic found.</ComboboxEmpty>
                <ComboboxList>
                    {(item: string) => (
                        <ComboboxItem key={item} value={item}>
                            {item}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}

interface ZoneGroup {
    value: string;
    items: string[];
}

const zones: ZoneGroup[] = [
    {
        value: 'Europe',
        items: ['Berlin (UTC+1)', 'Lisbon (UTC+0)', 'Paris (UTC+1)'],
    },
    {
        value: 'Americas',
        items: ['New York (UTC−5)', 'São Paulo (UTC−3)', 'Vancouver (UTC−8)'],
    },
    {
        value: 'Asia and Pacific',
        items: ['Seoul (UTC+9)', 'Sydney (UTC+11)', 'Tokyo (UTC+9)'],
    },
];

interface Member {
    value: string;
    label: string;
    role: string;
}

const members: Member[] = [
    { value: 'ada', label: 'Ada Lovelace', role: 'Owner' },
    { value: 'grace', label: 'Grace Hopper', role: 'Maintainer' },
    { value: 'katherine', label: 'Katherine Johnson', role: 'Reviewer' },
    { value: 'margaret', label: 'Margaret Hamilton', role: 'Reviewer' },
];

export const examples: DemoExample[] = [
    {
        name: 'multiple',
        title: 'Multiple with chips',
        description: 'Backspace removes the last chip.',
        render: () => (
            <div className="grid w-full max-w-sm gap-2">
                <Label htmlFor="combobox-demo-topics">Topics</Label>
                <TopicChips
                    id="combobox-demo-topics"
                    defaultValue={['Theming', 'Dark mode']}
                />
            </div>
        ),
    },
    {
        name: 'groups',
        title: 'Groups',
        render: () => (
            <div className="grid w-full max-w-xs gap-2">
                <Label htmlFor="combobox-demo-zone">Time zone</Label>
                <Combobox items={zones} defaultValue="Paris (UTC+1)">
                    <ComboboxInput
                        id="combobox-demo-zone"
                        placeholder="Select a time zone"
                    />
                    <ComboboxContent>
                        <ComboboxEmpty>No time zone found.</ComboboxEmpty>
                        <ComboboxList>
                            {(group: ZoneGroup, index: number) => (
                                <ComboboxGroup
                                    key={group.value}
                                    items={group.items}
                                >
                                    {index > 0 && <ComboboxSeparator />}
                                    <ComboboxLabel>{group.value}</ComboboxLabel>
                                    <ComboboxCollection>
                                        {(item: string) => (
                                            <ComboboxItem
                                                key={item}
                                                value={item}
                                            >
                                                {item}
                                            </ComboboxItem>
                                        )}
                                    </ComboboxCollection>
                                </ComboboxGroup>
                            )}
                        </ComboboxList>
                    </ComboboxContent>
                </Combobox>
            </div>
        ),
    },
    {
        name: 'popup-search',
        title: 'Search inside the popup',
        description: 'A button shows the value; the field moves into the list.',
        render: () => (
            <Combobox items={members} defaultValue={members[1]}>
                <ComboboxTrigger
                    render={
                        <Button
                            variant="outline"
                            className="w-56 justify-between font-normal"
                        />
                    }
                    className="*:last:hidden"
                >
                    <ComboboxValue placeholder="Assign a reviewer" />
                    <ChevronsUpDownIcon className="text-muted-foreground" />
                </ComboboxTrigger>
                <ComboboxContent>
                    <ComboboxInput
                        showTrigger={false}
                        placeholder="Search members"
                        aria-label="Search members"
                    />
                    <ComboboxEmpty>No member found.</ComboboxEmpty>
                    <ComboboxList>
                        {(member: Member) => (
                            <ComboboxItem key={member.value} value={member}>
                                <span className="grid">
                                    {member.label}
                                    <span className="text-xs text-muted-foreground">
                                        {member.role}
                                    </span>
                                </span>
                            </ComboboxItem>
                        )}
                    </ComboboxList>
                </ComboboxContent>
            </Combobox>
        ),
    },
    {
        name: 'states',
        title: 'States',
        description: 'Disabled and invalid, for one value and for chips.',
        render: () => (
            <div className="grid w-full max-w-lg gap-4 sm:grid-cols-2">
                <Combobox items={frameworks} defaultValue="Astro" disabled>
                    <ComboboxInput disabled aria-label="Locked framework" />
                </Combobox>
                <Combobox items={frameworks}>
                    <ComboboxInput
                        aria-invalid
                        aria-label="Required framework"
                        placeholder="Select a framework"
                    />
                    <ComboboxContent>
                        <ComboboxEmpty>No framework found.</ComboboxEmpty>
                        <ComboboxList>
                            {(item: string) => (
                                <ComboboxItem
                                    key={item}
                                    value={item}
                                    disabled={item === 'Nuxt'}
                                >
                                    {item}
                                </ComboboxItem>
                            )}
                        </ComboboxList>
                    </ComboboxContent>
                </Combobox>
                <div className="grid gap-2 sm:col-span-2">
                    <Label htmlFor="combobox-demo-invalid">Labels</Label>
                    <TopicChips
                        id="combobox-demo-invalid"
                        invalid
                        defaultValue={['Forms']}
                    />
                    <p className="text-sm text-destructive">
                        Pick at least two labels.
                    </p>
                </div>
            </div>
        ),
    },
];
