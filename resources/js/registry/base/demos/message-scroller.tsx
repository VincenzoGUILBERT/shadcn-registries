import {
    ArrowUpIcon,
    CheckIcon,
    FileCode2Icon,
    SearchIcon,
    SparklesIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import {
    Attachment,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from '@/registry/base/ui/attachment';
import { Bubble, BubbleContent } from '@/registry/base/ui/bubble';
import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import { Marker, MarkerContent } from '@/registry/base/ui/marker';
import {
    Message,
    MessageAvatar,
    MessageContent,
} from '@/registry/base/ui/message';
import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
    useMessageScroller,
    useMessageScrollerVisibility,
} from '@/registry/base/ui/message-scroller';
import {
    Trace,
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from '@/registry/base/ui/trace';
import type { DemoExample } from '@/types/registry';

interface Turn {
    id: string;
    role: 'user' | 'assistant';
    text: string;
}

const exchanges = [
    [
        'How do I add a preset?',
        'Create a file in themes/ and list only the tokens you want to override. Everything else falls back to the default look.',
    ],
    [
        'Can a preset change the radius?',
        'Yes. Override radius and the whole scale follows, because every other radius is computed from it.',
    ],
    [
        'What about a single component?',
        'Use its component tokens. Setting button-radius rounds buttons and leaves cards alone.',
    ],
    [
        'Does dark mode need its own preset?',
        'No, each token takes a light and a dark value, so one preset covers both modes.',
    ],
    [
        'How do I check that I missed nothing?',
        'Run the linter. It reports raw colours, unknown tokens and hard-coded durations with the line to fix.',
    ],
] as const;

function conversation(length: number): Turn[] {
    return Array.from({ length }, (_, index) => ({
        id: `turn-${index}`,
        role: index % 2 ? 'assistant' : 'user',
        text: exchanges[Math.floor(index / 2) % exchanges.length][index % 2],
    }));
}

function ChatTurn({ turn }: { turn: Turn }) {
    const own = turn.role === 'user';

    return (
        <Message align={own ? 'end' : 'start'}>
            {!own && (
                <MessageAvatar className="size-8 bg-primary text-primary-foreground">
                    <SparklesIcon className="size-4" />
                </MessageAvatar>
            )}
            <MessageContent>
                <Bubble
                    align={own ? 'end' : 'start'}
                    variant={own ? 'default' : 'muted'}
                >
                    <BubbleContent>{turn.text}</BubbleContent>
                </Bubble>
            </MessageContent>
        </Message>
    );
}

export default function Demo(props: Record<string, unknown>) {
    const { defaultScrollPosition, direction, messages, autoScroll } =
        props as {
            defaultScrollPosition?: 'start' | 'end' | 'last-anchor';
            direction?: 'start' | 'end';
            messages?: number;
            autoScroll?: boolean;
        };

    return (
        <div className="h-96 w-full max-w-lg overflow-hidden rounded-lg border">
            <MessageScrollerProvider
                key={defaultScrollPosition}
                defaultScrollPosition={defaultScrollPosition}
                autoScroll={autoScroll}
            >
                <MessageScroller>
                    <MessageScrollerViewport>
                        <MessageScrollerContent className="p-4">
                            {conversation(messages ?? 12).map((turn) => (
                                <MessageScrollerItem
                                    key={turn.id}
                                    messageId={turn.id}
                                    scrollAnchor={turn.role === 'user'}
                                >
                                    <ChatTurn turn={turn} />
                                </MessageScrollerItem>
                            ))}
                        </MessageScrollerContent>
                    </MessageScrollerViewport>
                    <MessageScrollerButton direction={direction} />
                </MessageScroller>
            </MessageScrollerProvider>
        </div>
    );
}

const answer =
    'I read the three preset files. Forest and sunset override 24 tokens each, ocean overrides 19. All of them keep at least 4.5:1 between muted text and its surface, so nothing needs to change before the release.';

/** Streams a canned answer word by word after each message sent. */
function LiveChat() {
    const [turns, setTurns] = useState<Turn[]>(() => conversation(6));
    const [draft, setDraft] = useState('Compare the contrast of our presets');
    const timer = useRef<ReturnType<typeof setInterval>>(undefined);
    const [streaming, setStreaming] = useState(false);

    useEffect(() => () => clearInterval(timer.current), []);

    const send = () => {
        const words = answer.split(' ');
        const id = `reply-${turns.length}`;
        let count = 0;

        setTurns([
            ...turns,
            { id: `sent-${turns.length}`, role: 'user', text: draft },
        ]);
        setDraft('');
        setStreaming(true);

        timer.current = setInterval(() => {
            count += 1;
            const text = words.slice(0, count).join(' ');

            setTurns((current) => [
                ...current.filter((turn) => turn.id !== id),
                { id, role: 'assistant', text },
            ]);

            if (count === words.length) {
                clearInterval(timer.current);
                setStreaming(false);
            }
        }, 80);
    };

    return (
        <div className="flex h-120 w-full max-w-lg flex-col overflow-hidden rounded-xl border bg-card">
            <MessageScrollerProvider autoScroll defaultScrollPosition="end">
                <MessageScroller className="flex-1">
                    <MessageScrollerViewport>
                        <MessageScrollerContent className="p-4">
                            {turns.map((turn) => (
                                <MessageScrollerItem
                                    key={turn.id}
                                    messageId={turn.id}
                                    scrollAnchor={turn.role === 'user'}
                                >
                                    <ChatTurn turn={turn} />
                                </MessageScrollerItem>
                            ))}
                        </MessageScrollerContent>
                    </MessageScrollerViewport>
                    <MessageScrollerButton />
                </MessageScroller>
            </MessageScrollerProvider>
            <form
                className="flex gap-2 border-t p-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    send();
                }}
            >
                <Input
                    aria-label="Message"
                    placeholder="Ask about your registry"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                />
                <Button
                    type="submit"
                    size="icon"
                    aria-label="Send"
                    disabled={streaming || !draft.trim()}
                >
                    <ArrowUpIcon />
                </Button>
            </form>
        </div>
    );
}

const questions = conversation(10).filter((turn) => turn.role === 'user');

function QuestionOutline() {
    const { scrollToMessage } = useMessageScroller();
    const { currentAnchorId } = useMessageScrollerVisibility();

    return (
        <nav
            aria-label="Questions"
            className="hidden w-48 shrink-0 flex-col gap-1 border-r p-2 sm:flex"
        >
            {questions.map((question) => (
                <Button
                    key={question.id}
                    size="sm"
                    variant={
                        question.id === currentAnchorId ? 'secondary' : 'ghost'
                    }
                    className="w-full justify-start"
                    onClick={() =>
                        scrollToMessage(question.id, { align: 'start' })
                    }
                >
                    <span className="truncate">{question.text}</span>
                </Button>
            ))}
        </nav>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'live-chat',
        title: 'Live chat',
        description:
            'Send the message: the view follows the streamed answer, unless you scroll away.',
        render: () => <LiveChat />,
    },
    {
        name: 'agent-thread',
        title: 'Agent thread',
        description:
            'A thread built from markers, attachments, traces and bubbles.',
        render: () => (
            <div className="h-120 w-full max-w-lg overflow-hidden rounded-xl border bg-card">
                <MessageScrollerProvider defaultScrollPosition="start">
                    <MessageScroller>
                        <MessageScrollerViewport>
                            <MessageScrollerContent className="p-4">
                                <MessageScrollerItem messageId="date">
                                    <Marker variant="separator">
                                        <MarkerContent>
                                            Today, 10:12
                                        </MarkerContent>
                                    </Marker>
                                </MessageScrollerItem>
                                <MessageScrollerItem
                                    messageId="request"
                                    scrollAnchor
                                >
                                    <Message align="end">
                                        <MessageContent>
                                            <Attachment size="sm">
                                                <AttachmentMedia>
                                                    <FileCode2Icon />
                                                </AttachmentMedia>
                                                <AttachmentContent>
                                                    <AttachmentTitle>
                                                        badge.tsx
                                                    </AttachmentTitle>
                                                    <AttachmentDescription>
                                                        TSX, 3 KB
                                                    </AttachmentDescription>
                                                </AttachmentContent>
                                            </Attachment>
                                            <Bubble align="end">
                                                <BubbleContent>
                                                    Add a success variant to
                                                    this badge, with tokens.
                                                </BubbleContent>
                                            </Bubble>
                                        </MessageContent>
                                    </Message>
                                </MessageScrollerItem>
                                <MessageScrollerItem messageId="work">
                                    <Trace>
                                        <TraceCollapsible>
                                            <TraceCollapsibleTrigger>
                                                <TraceLine>
                                                    <TraceIcon>
                                                        <SearchIcon />
                                                    </TraceIcon>
                                                    <TraceTitle>
                                                        Read 2 files
                                                    </TraceTitle>
                                                </TraceLine>
                                            </TraceCollapsibleTrigger>
                                            <TraceCollapsibleContent className="font-mono text-xs">
                                                <p>ui/badge.tsx</p>
                                                <p>tokens/semantic.json</p>
                                            </TraceCollapsibleContent>
                                        </TraceCollapsible>
                                        <TraceLine>
                                            <TraceIcon>
                                                <CheckIcon />
                                            </TraceIcon>
                                            <TraceTitle>
                                                Linter passed with 0 errors
                                            </TraceTitle>
                                        </TraceLine>
                                    </Trace>
                                </MessageScrollerItem>
                                <MessageScrollerItem messageId="result">
                                    <Bubble variant="ghost">
                                        <BubbleContent className="grid gap-2">
                                            <p>
                                                The badge now has a success
                                                variant, driven by two tokens:
                                                one for the fill and one for the
                                                text.
                                            </p>
                                            <p>
                                                Both point to the semantic
                                                success pair, so the four
                                                presets already have a value for
                                                them.
                                            </p>
                                        </BubbleContent>
                                    </Bubble>
                                </MessageScrollerItem>
                                <MessageScrollerItem
                                    messageId="follow-up"
                                    scrollAnchor
                                >
                                    <ChatTurn
                                        turn={{
                                            id: 'follow-up',
                                            role: 'user',
                                            text: 'Great. Do the same for warning, then open a pull request.',
                                        }}
                                    />
                                </MessageScrollerItem>
                                <MessageScrollerItem messageId="done">
                                    <Marker variant="border">
                                        <MarkerContent>
                                            Opened pull request 48
                                        </MarkerContent>
                                    </Marker>
                                </MessageScrollerItem>
                            </MessageScrollerContent>
                        </MessageScrollerViewport>
                        <MessageScrollerButton />
                    </MessageScroller>
                </MessageScrollerProvider>
            </div>
        ),
    },
    {
        name: 'outline',
        title: 'Jump to a question',
        description:
            'The hooks scroll to a message and tell which question is in view.',
        render: () => (
            <div className="flex h-96 w-full overflow-hidden rounded-lg border">
                <MessageScrollerProvider defaultScrollPosition="start">
                    <QuestionOutline />
                    <MessageScroller className="flex-1">
                        <MessageScrollerViewport>
                            <MessageScrollerContent className="p-4">
                                {conversation(10).map((turn) => (
                                    <MessageScrollerItem
                                        key={turn.id}
                                        messageId={turn.id}
                                        scrollAnchor={turn.role === 'user'}
                                    >
                                        <ChatTurn turn={turn} />
                                    </MessageScrollerItem>
                                ))}
                            </MessageScrollerContent>
                        </MessageScrollerViewport>
                        <MessageScrollerButton direction="start" />
                        <MessageScrollerButton />
                    </MessageScroller>
                </MessageScrollerProvider>
            </div>
        ),
    },
];
