import {
    ChevronRightIcon,
    ChevronsUpDownIcon,
    FileIcon,
    FolderIcon,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/registry/base/ui/collapsible';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    title?: string;
    defaultOpen?: boolean;
    disabled?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { title, defaultOpen, disabled } = props as PlaygroundProps;

    return (
        <Collapsible
            key={String(defaultOpen)}
            defaultOpen={defaultOpen}
            disabled={disabled}
            className="grid w-full max-w-sm gap-2"
        >
            <div className="flex items-center justify-between gap-4 pl-3">
                <span className="text-sm font-medium">{title}</span>
                <CollapsibleTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Toggle the list"
                        />
                    }
                >
                    <ChevronsUpDownIcon />
                </CollapsibleTrigger>
            </div>
            <div className="rounded-md border px-3 py-2 font-mono text-sm">
                ui/button.tsx
            </div>
            <CollapsibleContent className="grid gap-2">
                <div className="rounded-md border px-3 py-2 font-mono text-sm">
                    items/button.json
                </div>
                <div className="rounded-md border px-3 py-2 font-mono text-sm">
                    demos/button.tsx
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
}

interface TreeNode {
    name: string;
    children?: TreeNode[];
}

const tree: TreeNode[] = [
    {
        name: 'registry',
        children: [
            {
                name: 'base',
                children: [
                    { name: 'button.tsx' },
                    { name: 'card.tsx' },
                    { name: 'dialog.tsx' },
                ],
            },
            { name: 'tokens', children: [{ name: 'semantic.json' }] },
            { name: 'manifest.json' },
        ],
    },
    { name: 'package.json' },
];

function Tree({ nodes }: { nodes: TreeNode[] }) {
    return (
        <ul className="grid gap-0.5">
            {nodes.map(({ name, children }) => (
                <li key={name}>
                    {children ? (
                        <Collapsible defaultOpen={name !== 'tokens'}>
                            <CollapsibleTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="group/folder w-full justify-start font-normal aria-expanded:bg-transparent"
                                    />
                                }
                            >
                                <ChevronRightIcon className="text-muted-foreground transition-transform group-aria-expanded/folder:rotate-90" />
                                <FolderIcon className="text-muted-foreground" />
                                {name}
                            </CollapsibleTrigger>
                            <CollapsibleContent className="ml-4 border-l pl-2">
                                <Tree nodes={children} />
                            </CollapsibleContent>
                        </Collapsible>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start pl-7.5 font-normal"
                        >
                            <FileIcon className="text-muted-foreground" />
                            {name}
                        </Button>
                    )}
                </li>
            ))}
        </ul>
    );
}

function ReleaseNotes() {
    const [open, setOpen] = useState(false);

    return (
        <Collapsible
            open={open}
            onOpenChange={setOpen}
            className="grid w-full max-w-md gap-2 text-sm"
        >
            <p>
                This release moves every component to design tokens. Presets now
                apply without rebuilding the project.
            </p>
            <CollapsibleContent className="grid gap-2 text-muted-foreground">
                <p>
                    Component tokens default to the shared scale, so existing
                    themes keep working. Override one to change a single
                    component.
                </p>
                <p>
                    The linter now reports raw colours, literal lengths and
                    fixed durations.
                </p>
            </CollapsibleContent>
            <CollapsibleTrigger
                render={
                    <Button
                        variant="link"
                        size="sm"
                        className="justify-self-start px-0"
                    />
                }
            >
                {open ? 'Show less' : 'Show more'}
            </CollapsibleTrigger>
        </Collapsible>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'read-more',
        title: 'Read more',
        description: 'Controlled, so the trigger label follows the state.',
        render: () => <ReleaseNotes />,
    },
    {
        name: 'file-tree',
        title: 'File tree',
        description: 'Collapsibles nest: each folder keeps its own state.',
        render: () => (
            <div className="w-full max-w-xs rounded-lg border p-2">
                <Tree nodes={tree} />
            </div>
        ),
    },
    {
        name: 'advanced-settings',
        title: 'Advanced settings',
        description: 'Hide the fields most people never change.',
        render: () => (
            <Collapsible className="w-full max-w-sm">
                <Card>
                    <CardHeader>
                        <CardTitle>Deploy target</CardTitle>
                        <CardDescription>
                            Where the registry is published.
                        </CardDescription>
                        <CardAction>
                            <CollapsibleTrigger
                                render={<Button variant="outline" size="sm" />}
                            >
                                Advanced
                                <ChevronsUpDownIcon data-icon="inline-end" />
                            </CollapsibleTrigger>
                        </CardAction>
                    </CardHeader>
                    <CardContent className="gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="collapsible-demo-host">Host</Label>
                            <Input
                                id="collapsible-demo-host"
                                defaultValue="registry.example.com"
                            />
                        </div>
                        <CollapsibleContent className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="collapsible-demo-port">
                                    Port
                                </Label>
                                <Input
                                    id="collapsible-demo-port"
                                    inputMode="numeric"
                                    defaultValue="443"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="collapsible-demo-path">
                                    Path
                                </Label>
                                <Input
                                    id="collapsible-demo-path"
                                    defaultValue="/r"
                                />
                            </div>
                        </CollapsibleContent>
                    </CardContent>
                </Card>
            </Collapsible>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled',
        render: () => (
            <Collapsible disabled className="w-full max-w-sm">
                <CollapsibleTrigger
                    render={
                        <Button
                            variant="outline"
                            className="w-full justify-between"
                            disabled
                        />
                    }
                >
                    No warnings to show
                    <ChevronsUpDownIcon data-icon="inline-end" />
                </CollapsibleTrigger>
                <CollapsibleContent />
            </Collapsible>
        ),
    },
];
