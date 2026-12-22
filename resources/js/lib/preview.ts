/** What the preview document shows. Posted by the page that embeds it. */
export interface PreviewState {
    registry: string;
    item: string;
    values: Record<string, unknown>;
    css: string;
    tab: 'playground' | 'examples';
    dots: boolean;
}

const READY = 'forge:preview-ready';

/** Tells the embedding page that the document listens. */
export function announcePreview() {
    window.parent.postMessage(READY, window.location.origin);
}

export function isPreviewReady(event: MessageEvent, frame: HTMLIFrameElement) {
    return event.source === frame.contentWindow && event.data === READY;
}

export function postPreviewState(
    frame: HTMLIFrameElement,
    state: PreviewState,
) {
    frame.contentWindow?.postMessage(state, window.location.origin);
}

export function onPreviewState(listener: (state: PreviewState) => void) {
    const onMessage = (event: MessageEvent) => {
        if (
            event.source === window.parent &&
            event.origin === window.location.origin
        ) {
            listener(event.data as PreviewState);
        }
    };
    window.addEventListener('message', onMessage);

    return () => window.removeEventListener('message', onMessage);
}

/**
 * Copies the mode, the preset and the live token edits of the embedding page,
 * which all live on its `<html>`.
 */
export function followParentTheme() {
    const source = window.parent.document.documentElement;
    const target = document.documentElement;
    const attributes = ['class', 'style', 'data-preset'];

    const copy = () => {
        for (const name of attributes) {
            const value = source.getAttribute(name);

            if (value === null) {
                target.removeAttribute(name);
            } else {
                target.setAttribute(name, value);
            }
        }
    };

    const observer = new MutationObserver(copy);
    observer.observe(source, { attributeFilter: attributes });
    copy();

    return () => observer.disconnect();
}

/** Shortcuts the demo did not use reach the embedding page. */
export function forwardShortcuts() {
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.defaultPrevented || !(event.metaKey || event.ctrlKey)) {
            return;
        }

        const { key, code, metaKey, ctrlKey, altKey, shiftKey } = event;
        const copy = new KeyboardEvent('keydown', {
            key,
            code,
            metaKey,
            ctrlKey,
            altKey,
            shiftKey,
            cancelable: true,
        });

        if (!window.parent.dispatchEvent(copy)) {
            event.preventDefault();
            window.parent.focus();
        }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
}
