import {
    ArrowUpRightIcon,
    FolderPlusIcon,
    InboxIcon,
    PlusIcon,
    RotateCwIcon,
    SearchXIcon,
    WifiOffIcon,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarGroup } from '@/registry/base/ui/avatar';
import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/registry/base/ui/empty';
import { Input } from '@/registry/base/ui/input';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    media?: 'default' | 'icon';
    title?: string;
    description?: string;
    bordered?: boolean;
    actions?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { media, title, description, bordered, actions } =
        props as PlaygroundProps;

    return (
        <Empty className={bordered ? 'max-w-lg border' : 'max-w-lg'}>
            <EmptyHeader>
                <EmptyMedia variant={media}>
                    <FolderPlusIcon />
                </EmptyMedia>
                <EmptyTitle>{title}</EmptyTitle>
                <EmptyDescription>{description}</EmptyDescription>
            </EmptyHeader>
            {actions && (
                <EmptyContent>
                    <Button>
                        <PlusIcon data-icon="inline-start" />
                        New registry
                    </Button>
                </EmptyContent>
            )}
        </Empty>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'first-use',
        title: 'First use',
        description: 'Explains the view and offers the two likely next steps.',
        render: () => (
            <Empty className="border">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <FolderPlusIcon />
                    </EmptyMedia>
                    <EmptyTitle>Create your first component</EmptyTitle>
                    <EmptyDescription>
                        Start from a scaffold, or describe what you need and let
                        the studio draft it.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <div className="flex gap-2">
                        <Button>New component</Button>
                        <Button variant="outline">Open studio</Button>
                    </div>
                    <Button
                        variant="link"
                        size="sm"
                        nativeButton={false}
                        render={<a href="#guide" />}
                    >
                        Read the guide
                        <ArrowUpRightIcon data-icon="inline-end" />
                    </Button>
                </EmptyContent>
            </Empty>
        ),
    },
    {
        name: 'filled',
        title: 'Filled surface',
        description: 'A background instead of the dashed border.',
        render: () => (
            <Empty className="bg-muted/50">
                <EmptyHeader>
                    <EmptyMedia variant="icon" className="bg-background">
                        <InboxIcon />
                    </EmptyMedia>
                    <EmptyTitle>Inbox zero</EmptyTitle>
                    <EmptyDescription>
                        New review requests will appear here.
                    </EmptyDescription>
                </EmptyHeader>
            </Empty>
        ),
    },
    {
        name: 'custom-media',
        title: 'Custom media',
        description: 'The default media variant holds any visual.',
        render: () => (
            <Empty className="border">
                <EmptyHeader>
                    <EmptyMedia>
                        <AvatarGroup>
                            {['AL', 'GH', 'AT'].map((initials) => (
                                <Avatar key={initials} size="lg">
                                    <AvatarFallback>{initials}</AvatarFallback>
                                </Avatar>
                            ))}
                        </AvatarGroup>
                    </EmptyMedia>
                    <EmptyTitle>Nobody is online</EmptyTitle>
                    <EmptyDescription>
                        Leave a note and your team will see it when they are
                        back.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button variant="outline" size="sm">
                        Leave a note
                    </Button>
                </EmptyContent>
            </Empty>
        ),
    },
    {
        name: 'no-results',
        title: 'No search results',
        render: () => (
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle>Components</CardTitle>
                    <CardDescription>63 items in base</CardDescription>
                </CardHeader>
                <CardContent>
                    <Input
                        aria-label="Search components"
                        defaultValue="datagrid"
                    />
                    <Empty className="border p-8">
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <SearchXIcon />
                            </EmptyMedia>
                            <EmptyTitle>No match for “datagrid”</EmptyTitle>
                            <EmptyDescription>
                                Try table, or{' '}
                                <a href="#request">request a component</a>.
                            </EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                            <Button variant="outline" size="sm">
                                Clear search
                            </Button>
                        </EmptyContent>
                    </Empty>
                </CardContent>
            </Card>
        ),
    },
    {
        name: 'offline',
        title: 'Connection lost',
        render: () => (
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <WifiOffIcon />
                    </EmptyMedia>
                    <EmptyTitle>You are offline</EmptyTitle>
                    <EmptyDescription>
                        Drafts are kept on this device and sync once you
                        reconnect.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button variant="outline">
                        <RotateCwIcon data-icon="inline-start" />
                        Try again
                    </Button>
                </EmptyContent>
            </Empty>
        ),
    },
];
