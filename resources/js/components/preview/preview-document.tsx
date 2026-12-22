import { cn } from 'cn';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { isPreviewReady, postPreviewState } from '@/lib/preview';
import type { PreviewState } from '@/lib/preview';
import { urls } from '@/lib/urls';

/**
 * The demo in a document of its own: viewport units, breakpoints, portals and
 * keyboard handlers stay inside the canvas, as they would in a real page.
 */
export function PreviewDocument({
    className,
    registry,
    item,
    values,
    css,
    tab,
    dots,
}: PreviewState & { className?: string }) {
    const ref = useRef<HTMLIFrameElement>(null);
    const [isReady, setIsReady] = useState(false);

    const post = useEffectEvent(() => {
        if (ref.current) {
            postPreviewState(ref.current, {
                registry,
                item,
                values,
                css,
                tab,
                dots,
            });
        }
    });

    // Also fires when the document reloads, after a hot update for instance.
    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            if (ref.current && isPreviewReady(event, ref.current)) {
                setIsReady(true);
                post();
            }
        };
        window.addEventListener('message', onMessage);

        return () => window.removeEventListener('message', onMessage);
    }, []);

    useEffect(() => {
        if (isReady) {
            post();
        }
    }, [isReady, registry, item, values, css, tab, dots]);

    return (
        <iframe
            ref={ref}
            src={urls.preview()}
            title={`Preview of ${item}`}
            // An empty document is painted white, whatever the mode.
            className={cn(className, !isReady && 'invisible')}
        />
    );
}
