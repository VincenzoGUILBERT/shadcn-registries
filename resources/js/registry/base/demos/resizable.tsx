import { FileCodeIcon, FileJsonIcon, FolderOpenIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Badge } from '@/registry/base/ui/badge';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/registry/base/ui/resizable';
import { ScrollArea } from '@/registry/base/ui/scroll-area';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    orientation?: ComponentProps<typeof ResizablePanelGroup>['orientation'];
    withHandle?: boolean;
    disabled?: boolean;
}

function Pane({ title, detail }: { title: string; detail: string }) {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-1 p-4 text-center text-sm">
            <span className="font-medium">{title}</span>
            <span className="text-muted-foreground">{detail}</span>
        </div>
    );
}

export default function Demo(props: Record<string, unknown>) {
    const { orientation, withHandle, disabled } = props as PlaygroundProps;

    return (
        <div className="h-72 w-full max-w-lg overflow-hidden rounded-lg border">
            <ResizablePanelGroup
                key={orientation}
                orientation={orientation}
                disabled={disabled}
            >
                <ResizablePanel defaultSize="35%" minSize="20%">
                    <Pane title="Tokens" detail="Drag the line to resize." />
                </ResizablePanel>
                <ResizableHandle withHandle={withHandle} />
                <ResizablePanel minSize="30%">
                    <Pane
                        title="Preview"
                        detail="It never gets smaller than 30%."
                    />
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    );
}

const files = [
    { name: 'button.tsx', icon: FileCodeIcon },
    { name: 'button.json', icon: FileJsonIcon },
    { name: 'card.tsx', icon: FileCodeIcon },
    { name: 'card.json', icon: FileJsonIcon },
];

const source = [
    'import { cn } from "cn"',
    '',
    'function Skeleton({ className, ...props }) {',
    '  return (',
    '    <div',
    '      data-slot="skeleton"',
    '      className={cn("animate-pulse", className)}',
    '      {...props}',
    '    />',
    '  )',
    '}',
];

const messages = [
    { id: 1, from: 'Grace Hopper', subject: 'Release checklist', unread: true },
    { id: 2, from: 'Alan Kay', subject: 'Notes from the review', unread: true },
    { id: 3, from: 'Barbara Liskov', subject: 'Token naming', unread: false },
    { id: 4, from: 'Ken Thompson', subject: 'Build is green', unread: false },
];

export const examples: DemoExample[] = [
    {
        name: 'editor',
        title: 'Code editor',
        description: 'Nested groups: a file tree, an editor and a terminal.',
        render: () => (
            <div className="h-96 w-full overflow-hidden rounded-lg border">
                <ResizablePanelGroup>
                    <ResizablePanel defaultSize="26%" minSize="18%">
                        <div className="grid gap-0.5 p-2 text-sm">
                            <span className="flex items-center gap-2 px-2 py-1 font-medium">
                                <FolderOpenIcon className="size-4 text-muted-foreground" />
                                ui
                            </span>
                            {files.map(({ name, icon: Icon }, index) => (
                                <span
                                    key={name}
                                    data-active={index === 0}
                                    className="flex items-center gap-2 truncate rounded-md py-1 pl-6 font-mono text-xs data-[active=true]:bg-accent data-[active=true]:text-accent-foreground"
                                >
                                    <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                                    {name}
                                </span>
                            ))}
                        </div>
                    </ResizablePanel>
                    <ResizableHandle withHandle />
                    <ResizablePanel minSize="40%">
                        <ResizablePanelGroup orientation="vertical">
                            <ResizablePanel defaultSize="68%" minSize="30%">
                                <ScrollArea className="h-full">
                                    <pre className="p-4 font-mono text-xs leading-relaxed">
                                        {source.map((line, index) => (
                                            <div key={index}>
                                                <span className="mr-4 inline-block w-4 text-right text-muted-foreground select-none">
                                                    {index + 1}
                                                </span>
                                                {line}
                                            </div>
                                        ))}
                                    </pre>
                                </ScrollArea>
                            </ResizablePanel>
                            <ResizableHandle withHandle />
                            <ResizablePanel minSize="15%">
                                <div className="h-full bg-muted/50 p-4 font-mono text-xs">
                                    <p>$ php artisan registry:lint base</p>
                                    <p className="text-success">
                                        63 components, 0 errors
                                    </p>
                                </div>
                            </ResizablePanel>
                        </ResizablePanelGroup>
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>
        ),
    },
    {
        name: 'mail',
        title: 'List and detail',
        description: 'A plain line, without the grip.',
        render: () => (
            <div className="h-72 w-full overflow-hidden rounded-lg border">
                <ResizablePanelGroup>
                    <ResizablePanel defaultSize="40%" minSize="30%">
                        <ul className="divide-y text-sm">
                            {messages.map(({ id, from, subject, unread }) => (
                                <li
                                    key={id}
                                    className="grid gap-0.5 px-4 py-2.5"
                                >
                                    <span className="flex items-center justify-between gap-2 font-medium">
                                        <span className="truncate">{from}</span>
                                        {unread && <Badge>New</Badge>}
                                    </span>
                                    <span className="truncate text-muted-foreground">
                                        {subject}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </ResizablePanel>
                    <ResizableHandle />
                    <ResizablePanel minSize="40%">
                        <div className="grid gap-3 p-6 text-sm">
                            <p className="text-base font-medium">
                                Release checklist
                            </p>
                            <p className="text-muted-foreground">
                                Grace Hopper, today at 9:41
                            </p>
                            <p>
                                The linter passes and the previews are approved.
                                Only the changelog is missing before we can tag
                                the release.
                            </p>
                        </div>
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>
        ),
    },
    {
        name: 'three-columns',
        title: 'Three columns',
        description:
            'The side panels collapse when dragged past their minimum.',
        render: () => (
            <div className="h-48 w-full overflow-hidden rounded-lg border">
                <ResizablePanelGroup>
                    <ResizablePanel defaultSize="25%" minSize="15%" collapsible>
                        <Pane title="Layers" detail="Collapsible" />
                    </ResizablePanel>
                    <ResizableHandle withHandle />
                    <ResizablePanel minSize="30%">
                        <Pane title="Canvas" detail="Takes what is left" />
                    </ResizablePanel>
                    <ResizableHandle withHandle />
                    <ResizablePanel defaultSize="25%" minSize="15%" collapsible>
                        <Pane title="Inspector" detail="Collapsible" />
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>
        ),
    },
    {
        name: 'locked',
        title: 'Locked layout',
        description: 'disabled on the group freezes every handle.',
        render: () => (
            <div className="h-40 w-full max-w-lg overflow-hidden rounded-lg border">
                <ResizablePanelGroup disabled>
                    <ResizablePanel defaultSize="50%">
                        <Pane title="Before" detail="12 lint errors" />
                    </ResizablePanel>
                    <ResizableHandle />
                    <ResizablePanel>
                        <Pane title="After" detail="0 lint errors" />
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>
        ),
    },
];
