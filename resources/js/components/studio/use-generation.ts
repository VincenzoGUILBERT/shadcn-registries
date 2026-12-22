import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { streamGeneration } from '@/components/studio/generation-stream';
import type { DraftDetail } from '@/types/studio';

const LEAVE_MESSAGE =
    'Claude is still working on this draft. Stop it and leave?';

interface Live {
    /** Text of the answer being written, not in the entries yet. */
    text: string;
    activity: string | null;
}

/**
 * Runs generations and exposes the draft as they update it.
 *
 * The stream carries the draft itself: the development server handles one
 * request at a time, so nothing else can be loaded meanwhile.
 */
export function useGeneration(initial: DraftDetail) {
    const [seen, setSeen] = useState(initial);
    const [draft, setDraft] = useState(initial);
    const [live, setLive] = useState<Live | null>(null);
    const [error, setError] = useState<string | null>(null);
    const controller = useRef<AbortController | null>(null);

    // Fresh props, after a validation for instance, win over the last stream.
    if (initial !== seen) {
        setSeen(initial);
        setDraft(initial);
    }

    const stop = () => controller.current?.abort();

    const send = async (text: string) => {
        if (controller.current) {
            return;
        }

        const current = new AbortController();
        controller.current = current;
        setError(null);
        setLive({ text: '', activity: null });

        try {
            for await (const { event, data } of streamGeneration(
                initial.id,
                text,
                current.signal,
            )) {
                if (event === 'draft') {
                    setDraft(data.draft);
                    setLive({ text: '', activity: null });
                } else if (event === 'text') {
                    setLive(
                        (live) =>
                            live && { ...live, text: live.text + data.text },
                    );
                } else if (event === 'activity') {
                    setLive(
                        (live) => live && { ...live, activity: data.label },
                    );
                }
            }
        } catch (reason) {
            if (current.signal.aborted) {
                setDraft((draft) => ({
                    ...draft,
                    status: 'stopped',
                    entries: [
                        ...draft.entries,
                        {
                            type: 'notice',
                            level: 'info',
                            at: new Date().toISOString(),
                            text: 'Stopped. Files already written are kept.',
                        },
                    ],
                }));
            } else {
                setError(
                    reason instanceof Error ? reason.message : String(reason),
                );
            }
        }

        controller.current = null;
        setLive(null);
    };

    useEffect(() => {
        const removeListener = router.on('before', ({ detail: { visit } }) => {
            if (!controller.current || visit.prefetch) {
                return;
            }

            if (!window.confirm(LEAVE_MESSAGE)) {
                return false;
            }

            controller.current.abort();
        });

        return () => {
            removeListener();
            controller.current?.abort();
        };
    }, []);

    return {
        draft,
        isGenerating: live !== null,
        text: live?.text ?? '',
        activity: live?.activity ?? null,
        error,
        send,
        stop,
    };
}
