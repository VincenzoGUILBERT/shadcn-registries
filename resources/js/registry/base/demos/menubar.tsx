import { useState } from 'react';

import {
    Menubar,
    MenubarCheckboxItem,
    MenubarContent,
    MenubarGroup,
    MenubarItem,
    MenubarLabel,
    MenubarMenu,
    MenubarRadioGroup,
    MenubarRadioItem,
    MenubarSeparator,
    MenubarShortcut,
    MenubarSub,
    MenubarSubContent,
    MenubarSubTrigger,
    MenubarTrigger,
} from '@/registry/base/ui/menubar';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    shortcuts?: boolean;
    disabled?: boolean;
    loopFocus?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { shortcuts, disabled, loopFocus } = props as PlaygroundProps;

    return (
        <Menubar disabled={disabled} loopFocus={loopFocus}>
            <MenubarMenu>
                <MenubarTrigger>File</MenubarTrigger>
                <MenubarContent>
                    <MenubarItem>
                        New tab
                        {shortcuts && <MenubarShortcut>⌘T</MenubarShortcut>}
                    </MenubarItem>
                    <MenubarItem>
                        New window
                        {shortcuts && <MenubarShortcut>⌘N</MenubarShortcut>}
                    </MenubarItem>
                    <MenubarSeparator />
                    <MenubarItem>
                        Print…
                        {shortcuts && <MenubarShortcut>⌘P</MenubarShortcut>}
                    </MenubarItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>Edit</MenubarTrigger>
                <MenubarContent>
                    <MenubarItem>
                        Undo
                        {shortcuts && <MenubarShortcut>⌘Z</MenubarShortcut>}
                    </MenubarItem>
                    <MenubarItem disabled>
                        Redo
                        {shortcuts && <MenubarShortcut>⇧⌘Z</MenubarShortcut>}
                    </MenubarItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger>Help</MenubarTrigger>
                <MenubarContent>
                    <MenubarItem>Documentation</MenubarItem>
                    <MenubarItem>Report an issue</MenubarItem>
                </MenubarContent>
            </MenubarMenu>
        </Menubar>
    );
}

function EditorMenubar() {
    const [panels, setPanels] = useState({
        Explorer: true,
        Terminal: false,
        Minimap: true,
    });
    const [preset, setPreset] = useState('ocean');

    return (
        <div className="grid w-full max-w-lg gap-3">
            <Menubar>
                <MenubarMenu>
                    <MenubarTrigger>File</MenubarTrigger>
                    <MenubarContent className="w-52">
                        <MenubarItem>
                            New component…
                            <MenubarShortcut>⌘N</MenubarShortcut>
                        </MenubarItem>
                        <MenubarSub>
                            <MenubarSubTrigger>Open recent</MenubarSubTrigger>
                            <MenubarSubContent>
                                <MenubarItem>button.tsx</MenubarItem>
                                <MenubarItem>semantic.json</MenubarItem>
                                <MenubarItem>ocean.json</MenubarItem>
                                <MenubarSeparator />
                                <MenubarItem>Clear list</MenubarItem>
                            </MenubarSubContent>
                        </MenubarSub>
                        <MenubarSeparator />
                        <MenubarItem>
                            Save
                            <MenubarShortcut>⌘S</MenubarShortcut>
                        </MenubarItem>
                        <MenubarItem disabled>Revert file</MenubarItem>
                        <MenubarSeparator />
                        <MenubarItem variant="destructive">
                            Delete file
                        </MenubarItem>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger>View</MenubarTrigger>
                    <MenubarContent className="w-44">
                        <MenubarGroup>
                            <MenubarLabel inset>Panels</MenubarLabel>
                            {Object.entries(panels).map(([name, checked]) => (
                                <MenubarCheckboxItem
                                    key={name}
                                    checked={checked}
                                    onCheckedChange={(next) =>
                                        setPanels({ ...panels, [name]: next })
                                    }
                                >
                                    {name}
                                </MenubarCheckboxItem>
                            ))}
                        </MenubarGroup>
                        <MenubarSeparator />
                        <MenubarItem inset>
                            Full screen
                            <MenubarShortcut>⌃⌘F</MenubarShortcut>
                        </MenubarItem>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger>Preset</MenubarTrigger>
                    <MenubarContent>
                        <MenubarRadioGroup
                            value={preset}
                            onValueChange={setPreset}
                        >
                            {['ocean', 'sunset', 'mono'].map((name) => (
                                <MenubarRadioItem
                                    key={name}
                                    value={name}
                                    className="capitalize"
                                >
                                    {name}
                                </MenubarRadioItem>
                            ))}
                        </MenubarRadioGroup>
                    </MenubarContent>
                </MenubarMenu>
            </Menubar>
            <p className="px-1 text-sm text-muted-foreground">
                Preset {preset}, panels:{' '}
                {Object.entries(panels)
                    .filter(([, checked]) => checked)
                    .map(([name]) => name.toLowerCase())
                    .join(', ') || 'none'}
            </p>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'editor',
        title: 'Editor',
        description:
            'Submenus, checkboxes and radios. Once open, arrow keys move between menus.',
        render: () => <EditorMenubar />,
    },
    {
        name: 'disabled',
        title: 'Disabled',
        description: 'Disable one menu, or the whole bar.',
        render: () => (
            <div className="grid justify-items-start gap-3">
                <Menubar>
                    <MenubarMenu>
                        <MenubarTrigger>Page</MenubarTrigger>
                        <MenubarContent>
                            <MenubarItem>Duplicate</MenubarItem>
                            <MenubarItem>Move to…</MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                    <MenubarMenu disabled>
                        <MenubarTrigger className="data-disabled:opacity-(--disabled-opacity)">
                            Layout
                        </MenubarTrigger>
                    </MenubarMenu>
                </Menubar>
                <Menubar disabled className="opacity-(--disabled-opacity)">
                    <MenubarMenu>
                        <MenubarTrigger>Page</MenubarTrigger>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger>Layout</MenubarTrigger>
                    </MenubarMenu>
                </Menubar>
            </div>
        ),
    },
    {
        name: 'app-header',
        title: 'In a window header',
        description: 'Drop the border and shadow when the bar sits in a frame.',
        render: () => (
            <div className="w-full max-w-lg overflow-hidden rounded-lg border">
                <div className="flex items-center gap-2 border-b bg-muted/50 px-2 py-1">
                    <span className="px-1 text-sm font-semibold">Forge</span>
                    <Menubar className="h-8 border-transparent p-0 shadow-none">
                        <MenubarMenu>
                            <MenubarTrigger>Document</MenubarTrigger>
                            <MenubarContent>
                                <MenubarItem>Rename…</MenubarItem>
                                <MenubarItem>Version history</MenubarItem>
                                <MenubarItem>Export as PDF</MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                        <MenubarMenu>
                            <MenubarTrigger>Insert</MenubarTrigger>
                            <MenubarContent>
                                <MenubarItem>Table</MenubarItem>
                                <MenubarItem>Code block</MenubarItem>
                                <MenubarItem>Divider</MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                    </Menubar>
                </div>
                <div className="grid gap-2 p-6 text-sm">
                    <span className="font-medium">Naming tokens</span>
                    <span className="text-muted-foreground">
                        Start with the component, then the part, then the
                        property.
                    </span>
                </div>
            </div>
        ),
    },
];
