import {
    CheckCheckIcon,
    CopyIcon,
    FileTextIcon,
    RotateCwIcon,
    SparklesIcon,
    ThumbsUpIcon,
} from 'lucide-react';

import {
    Attachment,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
    AttachmentTrigger,
} from '@/registry/base/ui/attachment';
import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar';
import {
    Bubble,
    BubbleContent,
    BubbleGroup,
    BubbleReactions,
} from '@/registry/base/ui/bubble';
import { Button } from '@/registry/base/ui/button';
import { Marker, MarkerContent } from '@/registry/base/ui/marker';
import {
    Message,
    MessageAvatar,
    MessageContent,
    MessageFooter,
    MessageGroup,
    MessageHeader,
} from '@/registry/base/ui/message';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    align?: 'start' | 'end';
    author?: string;
    children?: string;
    avatar?: boolean;
    footer?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const {
        align,
        author = '',
        children,
        avatar,
        footer,
    } = props as PlaygroundProps;
    const initials = author
        .split(' ')
        .map((word) => word.charAt(0))
        .join('')
        .slice(0, 2);

    return (
        <Message align={align} className="max-w-md">
            {avatar && (
                <MessageAvatar>
                    <Avatar>
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                </MessageAvatar>
            )}
            <MessageContent>
                <MessageHeader>{author}</MessageHeader>
                <Bubble
                    align={align}
                    variant={align === 'end' ? 'default' : 'muted'}
                >
                    <BubbleContent>{children}</BubbleContent>
                </Bubble>
                {footer && <MessageFooter>Delivered at 14:32</MessageFooter>}
            </MessageContent>
        </Message>
    );
}

function AssistantAvatar() {
    return (
        <MessageAvatar className="size-8 bg-primary text-primary-foreground">
            <SparklesIcon className="size-4" />
        </MessageAvatar>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'exchange',
        title: 'Exchange',
        description:
            'align="end" mirrors the avatar, the content and the footer.',
        render: () => (
            <div className="grid w-full max-w-lg gap-6">
                <Message>
                    <MessageAvatar>
                        <Avatar>
                            <AvatarFallback>GH</AvatarFallback>
                        </Avatar>
                    </MessageAvatar>
                    <MessageContent>
                        <Bubble variant="muted">
                            <BubbleContent>
                                Did the new radius scale land in main?
                            </BubbleContent>
                        </Bubble>
                    </MessageContent>
                </Message>
                <Message align="end">
                    <MessageAvatar>
                        <Avatar>
                            <AvatarFallback>AL</AvatarFallback>
                        </Avatar>
                    </MessageAvatar>
                    <MessageContent>
                        <Bubble align="end">
                            <BubbleContent>
                                This morning. Pull and run the compiler again.
                            </BubbleContent>
                        </Bubble>
                    </MessageContent>
                </Message>
            </div>
        ),
    },
    {
        name: 'group',
        title: 'Consecutive messages',
        description: 'One avatar and one header for several bubbles.',
        render: () => (
            <MessageGroup className="w-full max-w-lg">
                <Message>
                    <MessageAvatar>
                        <Avatar>
                            <AvatarFallback>AT</AvatarFallback>
                        </Avatar>
                    </MessageAvatar>
                    <MessageContent>
                        <MessageHeader>Alan Turing</MessageHeader>
                        <BubbleGroup>
                            <Bubble variant="muted">
                                <BubbleContent>
                                    I ran the visual tests on every preset.
                                </BubbleContent>
                            </Bubble>
                            <Bubble variant="muted">
                                <BubbleContent>
                                    Only the mono preset moved, by one pixel.
                                </BubbleContent>
                            </Bubble>
                        </BubbleGroup>
                    </MessageContent>
                </Message>
            </MessageGroup>
        ),
    },
    {
        name: 'metadata',
        title: 'Header and footer',
        description: 'Delivery status, or actions on the answer.',
        render: () => (
            <div className="grid w-full max-w-lg gap-6">
                <Message align="end">
                    <MessageContent>
                        <Bubble align="end">
                            <BubbleContent>
                                List the components that still use raw colours.
                            </BubbleContent>
                        </Bubble>
                        <MessageFooter className="gap-1">
                            <CheckCheckIcon className="size-3.5" />
                            Read 14:32
                        </MessageFooter>
                    </MessageContent>
                </Message>
                <Message>
                    <AssistantAvatar />
                    <MessageContent>
                        <MessageHeader>Assistant</MessageHeader>
                        <Bubble variant="ghost">
                            <BubbleContent>
                                None. The last one was the chart tooltip, fixed
                                yesterday.
                            </BubbleContent>
                        </Bubble>
                        <MessageFooter className="gap-1">
                            <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Copy"
                            >
                                <CopyIcon />
                            </Button>
                            <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Helpful"
                            >
                                <ThumbsUpIcon />
                            </Button>
                            <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Regenerate"
                            >
                                <RotateCwIcon />
                            </Button>
                        </MessageFooter>
                    </MessageContent>
                </Message>
            </div>
        ),
    },
    {
        name: 'states',
        title: 'Pending and failed',
        render: () => (
            <div className="grid w-full max-w-lg gap-6">
                <Message align="end">
                    <MessageContent>
                        <Bubble align="end" variant="destructive">
                            <BubbleContent>
                                Deploy the preview to production.
                            </BubbleContent>
                        </Bubble>
                        <MessageFooter className="text-destructive">
                            Not sent
                            <Button
                                size="xs"
                                variant="link"
                                className="text-destructive"
                            >
                                Try again
                            </Button>
                        </MessageFooter>
                    </MessageContent>
                </Message>
                <Message>
                    <AssistantAvatar />
                    <MessageContent className="justify-center">
                        <Marker>
                            <Spinner />
                            <MarkerContent className="shimmer">
                                Thinking
                            </MarkerContent>
                        </Marker>
                    </MessageContent>
                </Message>
            </div>
        ),
    },
    {
        name: 'thread',
        title: 'Team thread',
        description: 'Messages with markers, attachments and reactions.',
        render: () => (
            <div className="grid w-full max-w-lg gap-6 rounded-xl border bg-card p-4">
                <Marker variant="separator">
                    <MarkerContent>Today</MarkerContent>
                </Marker>
                <Message>
                    <MessageAvatar>
                        <Avatar>
                            <AvatarFallback>GH</AvatarFallback>
                        </Avatar>
                    </MessageAvatar>
                    <MessageContent>
                        <MessageHeader>Grace Hopper</MessageHeader>
                        <Bubble variant="muted">
                            <BubbleContent>
                                Here is the audit. Page 4 has the three contrast
                                issues.
                            </BubbleContent>
                        </Bubble>
                        <Attachment size="sm">
                            <AttachmentMedia>
                                <FileTextIcon />
                            </AttachmentMedia>
                            <AttachmentContent>
                                <AttachmentTitle>
                                    accessibility-audit.pdf
                                </AttachmentTitle>
                                <AttachmentDescription>
                                    PDF, 3.2 MB
                                </AttachmentDescription>
                            </AttachmentContent>
                            <AttachmentTrigger aria-label="Open accessibility-audit.pdf" />
                        </Attachment>
                    </MessageContent>
                </Message>
                <Marker>
                    <MarkerContent>Ada assigned this to herself</MarkerContent>
                </Marker>
                <Message align="end">
                    <MessageContent>
                        <Bubble align="end">
                            <BubbleContent>
                                Thanks, I will fix them before the review.
                            </BubbleContent>
                            <BubbleReactions align="start">
                                <ThumbsUpIcon className="size-3.5" />
                                <span className="text-xs tabular-nums">2</span>
                            </BubbleReactions>
                        </Bubble>
                        <MessageFooter className="pt-3">
                            Read 9:41
                        </MessageFooter>
                    </MessageContent>
                </Message>
            </div>
        ),
    },
];
