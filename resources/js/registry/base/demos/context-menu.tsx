import {
    ClipboardIcon,
    CopyIcon,
    DownloadIcon,
    FileCode2Icon,
    FolderIcon,
    PencilIcon,
    ScissorsIcon,
    Trash2Icon,
} from 'lucide-react';
import { useState } from 'react';

import {
    ContextMenu,
    ContextMenuCheckboxItem,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
} from '@/registry/base/ui/context-menu';
import type { DemoExample } from '@/types/registry';

const area =
    'flex h-36 w-full max-w-sm items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground';

interface PlaygroundProps {
    icons?: boolean;
    shortcuts?: boolean;
    disabled?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { icons, shortcuts, disabled } = props as PlaygroundProps;

    return (
        <ContextMenu>
            <ContextMenuTrigger className={area}>
                Right click or long press here
            </ContextMenuTrigger>
            <ContextMenuContent className="w-48">
                <ContextMenuItem>
                    {icons && <ScissorsIcon />}
                    Cut
                    {shortcuts && <ContextMenuShortcut>⌘X</ContextMenuShortcut>}
                </ContextMenuItem>
                <ContextMenuItem>
                    {icons && <CopyIcon />}
                    Copy
                    {shortcuts && <ContextMenuShortcut>⌘C</ContextMenuShortcut>}
                </ContextMenuItem>
                <ContextMenuItem disabled={disabled}>
                    {icons && <ClipboardIcon />}
                    Paste
                    {shortcuts && <ContextMenuShortcut>⌘V</ContextMenuShortcut>}
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive">
                    {icons && <Trash2Icon />}
                    Delete
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
}

function CanvasMenu() {
    const [grid, setGrid] = useState(true);
    const [rulers, setRulers] = useState(false);
    const [zoom, setZoom] = useState('100');

    return (
        <ContextMenu>
            <ContextMenuTrigger className={area}>
                Canvas at {zoom}%, grid {grid ? 'on' : 'off'}
            </ContextMenuTrigger>
            <ContextMenuContent className="w-44">
                <ContextMenuGroup>
                    <ContextMenuLabel>View</ContextMenuLabel>
                    <ContextMenuCheckboxItem
                        checked={grid}
                        onCheckedChange={setGrid}
                    >
                        Grid
                    </ContextMenuCheckboxItem>
                    <ContextMenuCheckboxItem
                        checked={rulers}
                        onCheckedChange={setRulers}
                    >
                        Rulers
                    </ContextMenuCheckboxItem>
                </ContextMenuGroup>
                <ContextMenuSeparator />
                <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
                    <ContextMenuLabel>Zoom</ContextMenuLabel>
                    {['50', '100', '200'].map((value) => (
                        <ContextMenuRadioItem key={value} value={value}>
                            {value}%
                        </ContextMenuRadioItem>
                    ))}
                </ContextMenuRadioGroup>
            </ContextMenuContent>
        </ContextMenu>
    );
}

const files = [
    { name: 'ui', icon: FolderIcon, detail: '63 items' },
    { name: 'button.tsx', icon: FileCode2Icon, detail: '4 KB' },
    { name: 'card.tsx', icon: FileCode2Icon, detail: '3 KB' },
    { name: 'dialog.tsx', icon: FileCode2Icon, detail: '5 KB' },
];

export const examples: DemoExample[] = [
    {
        name: 'selection',
        title: 'Checkboxes and radios',
        render: () => <CanvasMenu />,
    },
    {
        name: 'submenu',
        title: 'Submenu',
        render: () => (
            <ContextMenu>
                <ContextMenuTrigger className={area}>
                    Right click this layer
                </ContextMenuTrigger>
                <ContextMenuContent className="w-48">
                    <ContextMenuItem inset>
                        Undo
                        <ContextMenuShortcut>⌘Z</ContextMenuShortcut>
                    </ContextMenuItem>
                    <ContextMenuItem inset disabled>
                        Redo
                        <ContextMenuShortcut>⇧⌘Z</ContextMenuShortcut>
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                    <ContextMenuSub>
                        <ContextMenuSubTrigger inset>
                            Arrange
                        </ContextMenuSubTrigger>
                        <ContextMenuSubContent>
                            <ContextMenuItem>Bring to front</ContextMenuItem>
                            <ContextMenuItem>Bring forward</ContextMenuItem>
                            <ContextMenuItem>Send backward</ContextMenuItem>
                            <ContextMenuItem>Send to back</ContextMenuItem>
                        </ContextMenuSubContent>
                    </ContextMenuSub>
                    <ContextMenuItem inset>Group selection</ContextMenuItem>
                </ContextMenuContent>
            </ContextMenu>
        ),
    },
    {
        name: 'file-list',
        title: 'File list',
        description: 'One menu per row, so the actions name the right file.',
        render: () => (
            <ul className="w-full max-w-sm rounded-lg border p-1 text-sm">
                {files.map(({ name, icon: Icon, detail }) => (
                    <ContextMenu key={name}>
                        <ContextMenuTrigger
                            render={
                                <li className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted data-popup-open:bg-muted" />
                            }
                        >
                            <Icon className="size-4 text-muted-foreground" />
                            <span className="flex-1 font-mono">{name}</span>
                            <span className="text-xs text-muted-foreground">
                                {detail}
                            </span>
                        </ContextMenuTrigger>
                        <ContextMenuContent>
                            <ContextMenuGroup>
                                <ContextMenuLabel>{name}</ContextMenuLabel>
                                <ContextMenuItem>
                                    <PencilIcon />
                                    Rename
                                </ContextMenuItem>
                                <ContextMenuItem>
                                    <DownloadIcon />
                                    Download
                                </ContextMenuItem>
                            </ContextMenuGroup>
                            <ContextMenuSeparator />
                            <ContextMenuItem variant="destructive">
                                <Trash2Icon />
                                Delete
                            </ContextMenuItem>
                        </ContextMenuContent>
                    </ContextMenu>
                ))}
            </ul>
        ),
    },
    {
        name: 'image',
        title: 'On an image',
        render: () => (
            <ContextMenu>
                <ContextMenuTrigger
                    render={
                        <img
                            alt="Gradient artwork"
                            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"
                            className="aspect-video w-full max-w-xs rounded-lg bg-linear-to-br from-primary to-chart-3"
                        />
                    }
                />
                <ContextMenuContent>
                    <ContextMenuItem>
                        <CopyIcon />
                        Copy image
                    </ContextMenuItem>
                    <ContextMenuItem>
                        <DownloadIcon />
                        Save as…
                    </ContextMenuItem>
                </ContextMenuContent>
            </ContextMenu>
        ),
    },
];
