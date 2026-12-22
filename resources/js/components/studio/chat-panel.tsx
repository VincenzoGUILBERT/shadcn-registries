import {
    ArrowUpIcon,
    CircleAlertIcon,
    CircleCheckIcon,
    CircleXIcon,
    FileCodeIcon,
    FileSearchIcon,
    InfoIcon,
    ListChecksIcon,
    SquareIcon,
    SwatchBookIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { RichText } from '@/components/studio/rich-text';
import { Button } from '@/registry/base/ui/button';
import { Spinner } from '@/registry/base/ui/spinner';
import { Textarea } from '@/registry/base/ui/textarea';
import type { DraftEntry } from '@/types/studio';

const STICK_DISTANCE = 48;

const toolIcons: Record<string, LucideIcon> = {
    write_file: FileCodeIcon,
    read_file: FileSearchIcon,
    list_tokens: SwatchBookIcon,
    list_components: SwatchBookIcon,
    validate: ListChecksIcon,
};

const plural = (count: number, noun: string) =>
    `${count} ${noun}${count === 1 ? '' : 's'}`;

function ValidationEntry({
    entry,
}: {
    entry: Extract<DraftEntry, { type: 'validation' }>;
}) {
    const Icon = entry.passed ? CircleCheckIcon : CircleXIcon;
    const problems = [
        entry.errorCount > 0 && plural(entry.errorCount, 'lint error'),
        entry.warningCount > 0 && plural(entry.warningCount, 'warning'),
        entry.typeErrorCount > 0 && plural(entry.typeErrorCount, 'type error'),
    ].filter(Boolean);

    return (
        <p
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 ${entry.passed ? 'bg-success-subtle text-success' : 'bg-destructive-subtle text-destructive'}`}
        >
            <Icon className="size-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1">
                {[entry.passed ? 'Passed' : 'Failed', ...problems].join(', ')}
            </span>
            {entry.round > 0 && <span>Repair {entry.round}</span>}
        </p>
    );
}

function Entry({ entry }: { entry: DraftEntry }) {
    switch (entry.type) {
        case 'user':
            return (
                <p className="ml-6 rounded-lg bg-muted px-3 py-2 break-words whitespace-pre-wrap">
                    {entry.text}
                </p>
            );
        case 'assistant':
            return (
                <p className="leading-relaxed break-words whitespace-pre-wrap">
                    <RichText text={entry.text} />
                </p>
            );
        case 'tool': {
            const Icon = toolIcons[entry.tool] ?? FileCodeIcon;

            return (
                <p className="flex items-center gap-1.5 text-muted-foreground">
                    <Icon className="size-3.5 shrink-0" aria-hidden />
                    <span className="min-w-0 truncate">{entry.text}</span>
                    {entry.isError && (
                        <span className="ml-auto text-destructive">
                            {entry.tool === 'validate'
                                ? 'Problems found'
                                : 'Refused'}
                        </span>
                    )}
                </p>
            );
        }
        case 'validation':
            return <ValidationEntry entry={entry} />;
        case 'notice': {
            const Icon = entry.level === 'info' ? InfoIcon : CircleAlertIcon;
            const color = {
                info: 'text-muted-foreground',
                warning: 'text-warning',
                error: 'text-destructive',
            }[entry.level];

            return (
                <p className={`flex gap-1.5 ${color}`}>
                    <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    <span className="min-w-0 break-words">{entry.text}</span>
                </p>
            );
        }
    }
}

interface ChatPanelProps {
    entries: DraftEntry[];
    /** Text being written. */
    text: string;
    activity: string | null;
    error: string | null;
    isGenerating: boolean;
    /** Why no message can be sent, null when one can. */
    disabledReason: string | null;
    onSend: (text: string) => void;
    onStop: () => void;
}

export function ChatPanel({
    entries,
    text,
    activity,
    error,
    isGenerating,
    disabledReason,
    onSend,
    onStop,
}: ChatPanelProps) {
    const scroller = useRef<HTMLDivElement>(null);
    const isStuck = useRef(true);
    const [message, setMessage] = useState('');

    // Follows the conversation unless the reader has scrolled up.
    useEffect(() => {
        if (isStuck.current && scroller.current) {
            scroller.current.scrollTop = scroller.current.scrollHeight;
        }
    }, [entries, text, activity, error, isGenerating]);

    const send = () => {
        if (message.trim() && !isGenerating && !disabledReason) {
            isStuck.current = true;
            onSend(message.trim());
            setMessage('');
        }
    };

    return (
        <section aria-label="Conversation" className="flex h-full flex-col">
            <div
                ref={scroller}
                role="log"
                aria-busy={isGenerating}
                tabIndex={0}
                onScroll={({ currentTarget: element }) => {
                    isStuck.current =
                        element.scrollHeight -
                            element.scrollTop -
                            element.clientHeight <
                        STICK_DISTANCE;
                }}
                className="flex min-h-0 flex-1 scrollbar-thin flex-col gap-3 overflow-y-auto p-3 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
            >
                {entries.map((entry, index) => (
                    <Entry key={index} entry={entry} />
                ))}
                {text.trim() && (
                    <p className="leading-relaxed break-words whitespace-pre-wrap">
                        <RichText text={text.trim()} />
                    </p>
                )}
                {isGenerating && (
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                        <Spinner className="size-3.5" />
                        {activity ?? 'Thinking'}
                    </p>
                )}
                {error && (
                    <p role="alert" className="flex gap-1.5 text-destructive">
                        <CircleAlertIcon
                            className="mt-0.5 size-3.5 shrink-0"
                            aria-hidden
                        />
                        {error}
                    </p>
                )}
            </div>
            <form
                className="grid gap-2 border-t border-border p-2"
                onSubmit={(event: FormEvent) => {
                    event.preventDefault();
                    send();
                }}
            >
                <Textarea
                    aria-label="Message to Claude"
                    value={message}
                    disabled={disabledReason !== null}
                    placeholder={
                        disabledReason ??
                        'Ask for a change: another variant, a softer look, a different demo'
                    }
                    className="max-h-40 min-h-16 resize-none text-xs shadow-none md:text-xs"
                    onChange={(event) => setMessage(event.target.value)}
                    onKeyDown={(event) => {
                        if (
                            event.key === 'Enter' &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing
                        ) {
                            event.preventDefault();
                            send();
                        }
                    }}
                />
                {isGenerating ? (
                    <Button
                        key="stop"
                        type="button"
                        variant="outline"
                        size="xs"
                        className="justify-self-end"
                        onClick={onStop}
                    >
                        <SquareIcon data-icon="inline-start" />
                        Stop
                    </Button>
                ) : (
                    <Button
                        key="send"
                        type="submit"
                        size="xs"
                        className="justify-self-end"
                        disabled={disabledReason !== null || !message.trim()}
                    >
                        <ArrowUpIcon data-icon="inline-start" />
                        Send
                    </Button>
                )}
            </form>
        </section>
    );
}
