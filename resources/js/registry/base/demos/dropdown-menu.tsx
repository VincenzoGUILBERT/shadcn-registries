import {
    ArchiveIcon,
    BellIcon,
    ChevronDownIcon,
    ChevronsUpDownIcon,
    Columns3Icon,
    CopyIcon,
    CreditCardIcon,
    EllipsisIcon,
    FolderInputIcon,
    LogOutIcon,
    PencilIcon,
    Trash2Icon,
    UserIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar';
import { Button } from '@/registry/base/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from '@/registry/base/ui/dropdown-menu';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { icons, shortcuts, disabled, ...position } = props as Pick<
        ComponentProps<typeof DropdownMenuContent>,
        'side' | 'align' | 'sideOffset'
    > & { icons?: boolean; shortcuts?: boolean; disabled?: boolean };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
                Open menu
                <ChevronDownIcon data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" {...position}>
                <DropdownMenuGroup>
                    <DropdownMenuLabel>button.tsx</DropdownMenuLabel>
                    <DropdownMenuItem>
                        {icons && <PencilIcon />}
                        Rename
                        {shortcuts && (
                            <DropdownMenuShortcut>F2</DropdownMenuShortcut>
                        )}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        {icons && <CopyIcon />}
                        Duplicate
                        {shortcuts && (
                            <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                        )}
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={disabled}>
                        {icons && <ArchiveIcon />}
                        Archive
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                    {icons && <Trash2Icon />}
                    Delete
                    {shortcuts && (
                        <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
                    )}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function ColumnsMenu() {
    const [columns, setColumns] = useState({
        Status: true,
        Owner: true,
        'Last release': false,
        Installs: true,
    });

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
                <Columns3Icon data-icon="inline-start" />
                Columns
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Visible columns</DropdownMenuLabel>
                    {Object.entries(columns).map(([name, checked]) => (
                        <DropdownMenuCheckboxItem
                            key={name}
                            checked={checked}
                            onCheckedChange={(next) =>
                                setColumns({ ...columns, [name]: next })
                            }
                        >
                            {name}
                        </DropdownMenuCheckboxItem>
                    ))}
                    <DropdownMenuCheckboxItem disabled checked>
                        Name
                    </DropdownMenuCheckboxItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

const sorts = [
    { value: 'recent', label: 'Recently updated' },
    { value: 'name', label: 'Name' },
    { value: 'installs', label: 'Most installed' },
];

function SortMenu() {
    const [sort, setSort] = useState('recent');

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
                Sort: {sorts.find(({ value }) => value === sort)?.label}
                <ChevronDownIcon data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52">
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                    {sorts.map(({ value, label }) => (
                        <DropdownMenuRadioItem
                            key={value}
                            value={value}
                            closeOnClick
                        >
                            {label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'selection',
        title: 'Checkboxes and radios',
        description:
            'Checkbox items stay open; the radio menu closes on choice.',
        render: () => (
            <div className="flex flex-wrap gap-3">
                <ColumnsMenu />
                <SortMenu />
            </div>
        ),
    },
    {
        name: 'submenu',
        title: 'Submenu',
        render: () => (
            <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" />}>
                    Actions
                    <ChevronDownIcon data-icon="inline-end" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48">
                    <DropdownMenuItem>
                        <PencilIcon />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                            <FolderInputIcon />
                            Move to
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                            <DropdownMenuItem>Marketing site</DropdownMenuItem>
                            <DropdownMenuItem>Design system</DropdownMenuItem>
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                    Archive
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem>2025</DropdownMenuItem>
                                    <DropdownMenuItem>2024</DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>New folder…</DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive">
                        <Trash2Icon />
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    },
    {
        name: 'inset',
        title: 'Inset items',
        description: 'inset lines text up with items that have an icon.',
        render: () => (
            <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="secondary" />}>
                    Edit
                    <ChevronDownIcon data-icon="inline-end" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel inset>Selection</DropdownMenuLabel>
                        <DropdownMenuItem>
                            <CopyIcon />
                            Copy
                            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem inset>
                            Paste
                            <DropdownMenuShortcut>⌘V</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem inset disabled>
                            Paste styles
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    },
    {
        name: 'account',
        title: 'Account menu',
        description: 'Without a width, the menu matches its trigger.',
        render: () => (
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="outline"
                            className="h-auto w-60 justify-start gap-3 py-2"
                        />
                    }
                >
                    <Avatar size="sm">
                        <AvatarFallback>AL</AvatarFallback>
                    </Avatar>
                    <span className="grid flex-1 text-left leading-tight">
                        Ada Lovelace
                        <span className="text-xs font-normal text-muted-foreground">
                            ada@example.com
                        </span>
                    </span>
                    <ChevronsUpDownIcon className="text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Account</DropdownMenuLabel>
                        <DropdownMenuItem>
                            <UserIcon />
                            Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <CreditCardIcon />
                            Billing
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <BellIcon />
                            Notifications
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <LogOutIcon />
                        Sign out
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    },
    {
        name: 'row-actions',
        title: 'Row actions',
        render: () => (
            <ul className="w-full max-w-md divide-y rounded-lg border text-sm">
                {['theme-ocean', 'theme-sunset', 'theme-mono'].map((name) => (
                    <li
                        key={name}
                        className="flex items-center justify-between py-1.5 pr-1.5 pl-3"
                    >
                        <span className="font-mono">{name}</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={`Actions for ${name}`}
                                    />
                                }
                            >
                                <EllipsisIcon />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem>Preview</DropdownMenuItem>
                                <DropdownMenuItem>Duplicate</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive">
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </li>
                ))}
            </ul>
        ),
    },
];
