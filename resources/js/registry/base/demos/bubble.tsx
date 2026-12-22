import { CopyIcon, ThumbsDownIcon, ThumbsUpIcon } from 'lucide-react';

import {
    Bubble,
    BubbleContent,
    BubbleGroup,
    BubbleReactions,
} from '@/registry/base/ui/bubble';
import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    variant?:
        | 'default'
        | 'secondary'
        | 'muted'
        | 'tinted'
        | 'outline'
        | 'ghost'
        | 'destructive';
    align?: 'start' | 'end';
    children?: string;
    reactions?: boolean;
    interactive?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { variant, align, children, reactions, interactive } =
        props as PlaygroundProps;

    return (
        <div className="flex w-full max-w-md flex-col py-4">
            <Bubble variant={variant} align={align}>
                <BubbleContent
                    render={interactive ? <button type="button" /> : undefined}
                >
                    {children}
                </BubbleContent>
                {reactions && (
                    <BubbleReactions align={align === 'end' ? 'start' : 'end'}>
                        <ThumbsUpIcon className="size-3.5" />
                        <span className="text-xs tabular-nums">2</span>
                    </BubbleReactions>
                )}
            </Bubble>
        </div>
    );
}

const variants = [
    { variant: 'default', text: 'Ship it on Thursday.' },
    { variant: 'secondary', text: 'Thursday works, I will prepare the notes.' },
    { variant: 'muted', text: 'The changelog is ready for review.' },
    { variant: 'tinted', text: 'Reminder: the freeze starts on Friday.' },
    { variant: 'outline', text: 'Should the preset be part of this release?' },
    { variant: 'ghost', text: 'Yes, all four presets are included.' },
    { variant: 'destructive', text: 'Your message could not be delivered.' },
] as const;

const suggestions = [
    'Summarise the open pull requests',
    'Draft the release notes',
    'Find components without a demo',
];

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        render: () => (
            <BubbleGroup className="w-full max-w-md">
                {variants.map(({ variant, text }) => (
                    <Bubble key={variant} variant={variant}>
                        <BubbleContent>{text}</BubbleContent>
                    </Bubble>
                ))}
            </BubbleGroup>
        ),
    },
    {
        name: 'alignment',
        title: 'Alignment',
        description: 'Incoming at the start, outgoing at the end.',
        render: () => (
            <BubbleGroup className="w-full max-w-md">
                <Bubble variant="muted">
                    <BubbleContent>
                        Do we still support the old token names?
                    </BubbleContent>
                </Bubble>
                <Bubble align="end">
                    <BubbleContent>
                        Until the next major version, with a warning.
                    </BubbleContent>
                </Bubble>
                <Bubble align="end">
                    <BubbleContent>
                        The linter lists every place that needs a change, so the
                        migration should be quick.
                    </BubbleContent>
                </Bubble>
            </BubbleGroup>
        ),
    },
    {
        name: 'reactions',
        title: 'Reactions',
        description:
            'Pinned to any corner. The ring matches a card, so place them on one.',
        render: () => (
            <Card className="w-full max-w-md">
                <CardContent className="gap-8 py-2">
                    <Bubble variant="muted">
                        <BubbleContent>
                            Contrast is fixed in all four presets.
                        </BubbleContent>
                        <BubbleReactions>
                            <ThumbsUpIcon className="size-3.5" />
                            <span className="text-xs tabular-nums">3</span>
                        </BubbleReactions>
                    </Bubble>
                    <Bubble align="end">
                        <BubbleContent>
                            Here is the summary you asked for.
                        </BubbleContent>
                        <BubbleReactions align="start">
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
                                aria-label="Not helpful"
                            >
                                <ThumbsDownIcon />
                            </Button>
                            <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Copy"
                            >
                                <CopyIcon />
                            </Button>
                        </BubbleReactions>
                    </Bubble>
                </CardContent>
            </Card>
        ),
    },
    {
        name: 'suggestions',
        title: 'Suggested replies',
        description:
            'Render the content as a button or a link to make it clickable.',
        render: () => (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Where should we start?</CardTitle>
                    <CardDescription>
                        Pick a suggestion or write your own.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <BubbleGroup>
                        {suggestions.map((suggestion) => (
                            <Bubble key={suggestion} variant="outline">
                                <BubbleContent
                                    render={<button type="button" />}
                                >
                                    {suggestion}
                                </BubbleContent>
                            </Bubble>
                        ))}
                        <Bubble variant="tinted">
                            <BubbleContent render={<a href="#templates" />}>
                                Browse all templates
                            </BubbleContent>
                        </Bubble>
                    </BubbleGroup>
                </CardContent>
            </Card>
        ),
    },
    {
        name: 'rich-content',
        title: 'Rich content',
        description: 'The ghost variant leaves long answers unframed.',
        render: () => (
            <BubbleGroup className="w-full max-w-lg gap-4">
                <Bubble align="end">
                    <BubbleContent>What is a tier 3 token?</BubbleContent>
                </Bubble>
                <Bubble variant="ghost">
                    <BubbleContent className="grid gap-2">
                        <p>
                            A decision that belongs to one component. It points
                            to a semantic token, so themes keep working:
                        </p>
                        <ul className="list-inside list-disc">
                            <li>
                                <code className="font-mono text-xs">
                                    button-radius
                                </code>{' '}
                                rounds buttons only
                            </li>
                            <li>
                                <code className="font-mono text-xs">
                                    dialog-shadow
                                </code>{' '}
                                lifts dialogs only
                            </li>
                        </ul>
                    </BubbleContent>
                </Bubble>
            </BubbleGroup>
        ),
    },
];
