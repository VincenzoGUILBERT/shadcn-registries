import { Head } from '@inertiajs/react';
import { useEffect, useEffectEvent } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';

import { ChatPanel } from '@/components/studio/chat-panel';
import { DraftActions } from '@/components/studio/draft-actions';
import { DraftInspector } from '@/components/studio/draft-inspector';
import { DraftPreview } from '@/components/studio/draft-preview';
import { DraftStatus } from '@/components/studio/draft-status';
import { useGeneration } from '@/components/studio/use-generation';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/registry/base/ui/resizable';
import type { DraftDetail, StudioSettings } from '@/types/studio';

interface StudioShowProps {
    settings: StudioSettings;
    draft: DraftDetail;
}

const tokenFormat = new Intl.NumberFormat('en', { notation: 'compact' });

function Usage({ usage }: Pick<DraftDetail, 'usage'>) {
    const input = usage.input + usage.cacheRead + usage.cacheWrite;

    if (input === 0) {
        return null;
    }

    return (
        <span
            className="font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums max-lg:hidden"
            title={`${tokenFormat.format(usage.cacheRead)} of the tokens read came from the cache`}
        >
            {tokenFormat.format(input)} in, {tokenFormat.format(usage.output)}{' '}
            out
        </span>
    );
}

function Workbench({ settings, draft: initial }: StudioShowProps) {
    const { draft, isGenerating, text, activity, error, send, stop } =
        useGeneration(initial);
    const layout = useDefaultLayout({ id: 'forge:studio' });

    const start = useEffectEvent(() => {
        if (
            settings.isConfigured &&
            draft.status === 'new' &&
            draft.entries.length === 0
        ) {
            void send(draft.prompt);
        }
    });

    // A new draft starts by itself. Deferred so that an effect undone right
    // away, as React does in development, does not send the prompt.
    useEffect(() => {
        const timer = setTimeout(() => start());

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="flex h-full flex-col">
            <header className="flex h-11 shrink-0 items-center gap-3 border-b border-border px-3">
                <h1 className="min-w-0 truncate font-mono text-sm font-medium">
                    <span className="text-muted-foreground">
                        {draft.namespace}/
                    </span>
                    {draft.item}
                </h1>
                <DraftStatus
                    status={isGenerating ? 'generating' : draft.status}
                />
                <span className="flex-1 truncate text-xs text-muted-foreground">
                    {draft.model}
                </span>
                <Usage usage={draft.usage} />
                <DraftActions draft={draft} isGenerating={isGenerating} />
            </header>
            <ResizablePanelGroup
                className="min-h-0 flex-1"
                defaultLayout={layout.defaultLayout}
                onLayoutChanged={layout.onLayoutChanged}
            >
                <ResizablePanel
                    id="chat"
                    defaultSize="26%"
                    minSize="18%"
                    style={{ overflow: 'hidden' }}
                >
                    <ChatPanel
                        entries={draft.entries}
                        text={text}
                        activity={activity}
                        error={error}
                        isGenerating={isGenerating}
                        disabledReason={
                            settings.isConfigured
                                ? null
                                : 'Set ANTHROPIC_API_KEY in .env, then reload, to talk to Claude'
                        }
                        onSend={(message) => void send(message)}
                        onStop={stop}
                    />
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel
                    id="preview"
                    defaultSize="44%"
                    minSize="25%"
                    style={{ overflow: 'hidden' }}
                >
                    <DraftPreview draft={draft} isGenerating={isGenerating} />
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel
                    id="inspector"
                    defaultSize="30%"
                    minSize="18%"
                    style={{ overflow: 'hidden' }}
                >
                    <DraftInspector draft={draft} />
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    );
}

export default function StudioShow(props: StudioShowProps) {
    return (
        <>
            <Head title={`${props.draft.item} draft`} />
            <Workbench key={props.draft.id} {...props} />
        </>
    );
}
