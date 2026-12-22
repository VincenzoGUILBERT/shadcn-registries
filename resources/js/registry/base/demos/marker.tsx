import {
    CalendarClockIcon,
    FileCheckIcon,
    GitBranchIcon,
    SearchIcon,
    UserPlusIcon,
} from 'lucide-react';

import { Bubble, BubbleContent } from '@/registry/base/ui/bubble';
import { Marker, MarkerContent, MarkerIcon } from '@/registry/base/ui/marker';
import { Message, MessageContent } from '@/registry/base/ui/message';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { variant, children, icon } = props as {
        variant?: 'default' | 'separator' | 'border';
        children?: string;
        icon?: boolean;
    };

    return (
        <Marker variant={variant} className="max-w-md">
            {icon && (
                <MarkerIcon>
                    <UserPlusIcon />
                </MarkerIcon>
            )}
            <MarkerContent>{children}</MarkerContent>
        </Marker>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        render: () => (
            <div className="grid w-full max-w-md gap-6">
                <Marker>
                    <MarkerContent>Grace joined the thread</MarkerContent>
                </Marker>
                <Marker variant="separator">
                    <MarkerContent>Today</MarkerContent>
                </Marker>
                <Marker variant="border">
                    <MarkerContent>
                        Worked for 2 minutes 14 seconds
                    </MarkerContent>
                </Marker>
            </div>
        ),
    },
    {
        name: 'with-icon',
        title: 'With icon',
        render: () => (
            <div className="grid w-full max-w-md gap-4">
                <Marker>
                    <MarkerIcon>
                        <GitBranchIcon />
                    </MarkerIcon>
                    <MarkerContent>
                        Switched to feature/sunset-preset
                    </MarkerContent>
                </Marker>
                <Marker>
                    <MarkerIcon>
                        <Spinner />
                    </MarkerIcon>
                    <MarkerContent>Checking contrast ratios</MarkerContent>
                </Marker>
                <Marker variant="separator">
                    <MarkerIcon>
                        <CalendarClockIcon />
                    </MarkerIcon>
                    <MarkerContent>Resumes Monday at 9:00</MarkerContent>
                </Marker>
            </div>
        ),
    },
    {
        name: 'links',
        title: 'Links',
        description: 'The whole marker, or part of its text, can be a link.',
        render: () => (
            <div className="grid w-full max-w-md gap-4">
                <Marker render={<a href="#report" />}>
                    <MarkerIcon>
                        <FileCheckIcon />
                    </MarkerIcon>
                    <MarkerContent>Open the lint report</MarkerContent>
                </Marker>
                <Marker>
                    <MarkerIcon>
                        <SearchIcon />
                    </MarkerIcon>
                    <MarkerContent>
                        Read 4 files, including{' '}
                        <a href="#semantic">semantic.json</a>
                    </MarkerContent>
                </Marker>
            </div>
        ),
    },
    {
        name: 'conversation',
        title: 'In a conversation',
        render: () => (
            <div className="grid w-full max-w-md gap-6">
                <Marker variant="separator">
                    <MarkerContent>Tuesday, 14:20</MarkerContent>
                </Marker>
                <Message align="end">
                    <MessageContent>
                        <Bubble align="end">
                            <BubbleContent>
                                Can we darken the muted text? It fails in
                                forest.
                            </BubbleContent>
                        </Bubble>
                    </MessageContent>
                </Message>
                <Marker>
                    <MarkerIcon>
                        <FileCheckIcon />
                    </MarkerIcon>
                    <MarkerContent>Edited themes/forest.json</MarkerContent>
                </Marker>
                <Message>
                    <MessageContent>
                        <Bubble variant="muted">
                            <BubbleContent>
                                Done. Muted text now reaches 5.1:1 on every
                                surface.
                            </BubbleContent>
                        </Bubble>
                    </MessageContent>
                </Message>
            </div>
        ),
    },
];
