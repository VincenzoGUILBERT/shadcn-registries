import {
    BlocksIcon,
    CalculatorIcon,
    CalendarIcon,
    CreditCardIcon,
    MoonIcon,
    PaletteIcon,
    PlusIcon,
    SearchIcon,
    SettingsIcon,
    SunIcon,
    UserIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from '@/registry/base/ui/command';
import { Kbd } from '@/registry/base/ui/kbd';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    placeholder?: string;
    empty?: string;
    icons?: boolean;
    shortcuts?: boolean;
    loop?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { placeholder, empty, icons, shortcuts, loop } =
        props as PlaygroundProps;

    return (
        <Command
            loop={loop}
            label="Playground commands"
            className="h-auto max-w-sm border"
        >
            <CommandInput placeholder={placeholder} />
            <CommandList>
                <CommandEmpty>{empty}</CommandEmpty>
                <CommandGroup heading="Suggestions">
                    <CommandItem>
                        {icons && <CalendarIcon />}
                        Calendar
                    </CommandItem>
                    <CommandItem>
                        {icons && <CalculatorIcon />}
                        Calculator
                    </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Settings">
                    <CommandItem>
                        {icons && <UserIcon />}
                        Profile
                        {shortcuts && <CommandShortcut>⌘P</CommandShortcut>}
                    </CommandItem>
                    <CommandItem>
                        {icons && <CreditCardIcon />}
                        Billing
                        {shortcuts && <CommandShortcut>⌘B</CommandShortcut>}
                    </CommandItem>
                    <CommandItem>
                        {icons && <SettingsIcon />}
                        Preferences
                        {shortcuts && <CommandShortcut>⌘,</CommandShortcut>}
                    </CommandItem>
                </CommandGroup>
            </CommandList>
        </Command>
    );
}

const components = [
    'Accordion',
    'Alert dialog',
    'Button',
    'Calendar',
    'Combobox',
    'Data table',
];

function Palette() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'j' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                setOpen((current) => !current);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, []);

    const close = () => setOpen(false);

    return (
        <>
            <Button
                variant="outline"
                className="w-full max-w-xs justify-start text-muted-foreground"
                onClick={() => setOpen(true)}
            >
                <SearchIcon data-icon="inline-start" />
                Search the registry
                <Kbd className="ml-auto">⌘J</Kbd>
            </Button>
            <CommandDialog
                open={open}
                onOpenChange={setOpen}
                title="Registry search"
                description="Find a component or run an action."
            >
                <Command label="Registry search">
                    <CommandInput placeholder="Search components and actions" />
                    <CommandList>
                        <CommandEmpty>Nothing matches.</CommandEmpty>
                        <CommandGroup heading="Actions">
                            <CommandItem onSelect={close}>
                                <PlusIcon />
                                New component
                                <CommandShortcut>⌘N</CommandShortcut>
                            </CommandItem>
                            <CommandItem onSelect={close}>
                                <PaletteIcon />
                                Edit tokens
                                <CommandShortcut>⌘T</CommandShortcut>
                            </CommandItem>
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading="Components">
                            {components.map((name) => (
                                <CommandItem key={name} onSelect={close}>
                                    <BlocksIcon />
                                    {name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </CommandDialog>
        </>
    );
}

const appearances = [
    { value: 'light', label: 'Light', icon: SunIcon },
    { value: 'dark', label: 'Dark', icon: MoonIcon },
    { value: 'system', label: 'Match system', icon: SettingsIcon },
];

function AppearancePicker() {
    const [value, setValue] = useState('dark');

    return (
        <Command label="Appearance" className="h-auto max-w-xs border">
            <CommandList>
                <CommandGroup heading="Appearance">
                    {appearances.map(({ value: name, label, icon: Icon }) => (
                        <CommandItem
                            key={name}
                            value={label}
                            data-checked={name === value}
                            onSelect={() => setValue(name)}
                        >
                            <Icon />
                            {label}
                        </CommandItem>
                    ))}
                </CommandGroup>
            </CommandList>
        </Command>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'dialog',
        title: 'Command palette',
        description: 'Opens from the button or with ⌘J / Ctrl J.',
        render: () => <Palette />,
    },
    {
        name: 'checked',
        title: 'Checked item',
        description: 'data-checked shows the tick; no search field needed.',
        render: () => <AppearancePicker />,
    },
    {
        name: 'empty',
        title: 'No results',
        render: () => (
            <Command label="Members" className="h-auto max-w-sm border">
                <CommandInput
                    placeholder="Search members"
                    value="Hedy"
                    readOnly
                />
                <CommandList>
                    <CommandEmpty className="grid justify-items-center gap-3">
                        <span className="text-muted-foreground">
                            No member called “Hedy”
                        </span>
                        <Button variant="outline" size="sm">
                            <PlusIcon data-icon="inline-start" />
                            Invite Hedy
                        </Button>
                    </CommandEmpty>
                    <CommandGroup heading="Members">
                        <CommandItem>Ada Lovelace</CommandItem>
                        <CommandItem>Grace Hopper</CommandItem>
                    </CommandGroup>
                </CommandList>
            </Command>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled items',
        description: 'Skipped by the arrow keys, still found by the search.',
        render: () => (
            <Command label="Deploy" className="h-auto max-w-sm border">
                <CommandInput placeholder="Choose an environment" />
                <CommandList>
                    <CommandEmpty>No environment found.</CommandEmpty>
                    <CommandGroup heading="Deploy to">
                        <CommandItem>
                            Preview
                            <CommandShortcut>Ready</CommandShortcut>
                        </CommandItem>
                        <CommandItem>
                            Staging
                            <CommandShortcut>Ready</CommandShortcut>
                        </CommandItem>
                        <CommandItem disabled>
                            Production
                            <CommandShortcut>Needs approval</CommandShortcut>
                        </CommandItem>
                    </CommandGroup>
                </CommandList>
            </Command>
        ),
    },
];
