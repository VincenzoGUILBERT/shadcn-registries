import type { GenerationEvent } from '@/types/studio';

function xsrfToken(): string {
    const cookie = document.cookie
        .split('; ')
        .find((entry) => entry.startsWith('XSRF-TOKEN='));

    return decodeURIComponent(cookie?.slice('XSRF-TOKEN='.length) ?? '');
}

async function failure(response: Response): Promise<Error> {
    const body = (await response.json().catch(() => null)) as {
        message?: string;
    } | null;

    return new Error(
        response.status === 419
            ? 'Your session expired. Reload the page, then send your message again.'
            : body?.message || `The server answered ${response.status}.`,
    );
}

/** Sends a message to Claude and yields what the server streams back. */
export async function* streamGeneration(
    draft: string,
    text: string,
    signal: AbortSignal,
): AsyncGenerator<GenerationEvent> {
    const response = await fetch(`/studio/drafts/${draft}/messages`, {
        method: 'POST',
        signal,
        headers: {
            Accept: 'application/json, text/event-stream',
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': xsrfToken(),
        },
        body: JSON.stringify({ text }),
    });

    if (!response.ok || !response.body) {
        throw await failure(response);
    }

    const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
    let buffer = '';

    while (true) {
        const { done, value } = await reader.read();

        if (done) {
            return;
        }

        const messages = (buffer + value).split('\n\n');
        buffer = messages.pop() ?? '';

        for (const message of messages) {
            const match = /^event: (.+)\ndata: (.+)$/.exec(message);

            if (match) {
                yield {
                    event: match[1],
                    data: JSON.parse(match[2]),
                } as GenerationEvent;
            }
        }
    }
}
