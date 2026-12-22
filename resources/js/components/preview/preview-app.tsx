import { cn } from 'cn';
import { useEffect, useState } from 'react';

import {
    DemoBoundary,
    DemoFrame,
    ExampleView,
} from '@/components/preview/demo-frame';
import { announcePreview, onPreviewState } from '@/lib/preview';
import type { PreviewState } from '@/lib/preview';
import type { DemoExample } from '@/types/registry';

function ExampleGallery({ examples }: { examples: DemoExample[] }) {
    return (
        <div className="grid w-full gap-px self-start bg-border">
            {examples.map(({ name, title, description, render }) => (
                <section key={name} className="grid bg-background">
                    <header className="flex items-baseline gap-2 px-3 pt-2 text-xs">
                        <h3 className="font-medium">{title}</h3>
                        {description && (
                            <p className="text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </header>
                    <div className="flex min-h-24 min-w-0 flex-wrap items-center justify-center gap-3 overflow-x-auto p-6">
                        <DemoBoundary>
                            <ExampleView render={render} />
                        </DemoBoundary>
                    </div>
                </section>
            ))}
        </div>
    );
}

/** Content of the preview document. */
export function PreviewApp() {
    const [state, setState] = useState<PreviewState | null>(null);

    useEffect(() => {
        const stop = onPreviewState(setState);
        announcePreview();

        return stop;
    }, []);

    if (!state) {
        return null;
    }

    const { registry, item, values, css, tab, dots } = state;

    return (
        <>
            {css !== '' && <style>{css}</style>}
            <main
                className={cn(
                    'flex min-h-svh items-center justify-center',
                    dots && 'canvas-dots',
                )}
            >
                <DemoFrame registry={registry} item={item}>
                    {({ default: Demo, examples = [] }) =>
                        tab === 'playground' ? (
                            <div className="flex w-full min-w-0 items-center justify-center p-8">
                                <Demo {...values} />
                            </div>
                        ) : examples.length > 0 ? (
                            <ExampleGallery examples={examples} />
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                This demo exports no example.
                            </p>
                        )
                    }
                </DemoFrame>
            </main>
        </>
    );
}
