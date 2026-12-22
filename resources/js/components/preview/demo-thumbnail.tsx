import { use, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { DemoFrame } from '@/components/preview/demo-frame';
import { hasDemoModule, loadDemoDefaults } from '@/lib/demos';

function WithDefaults({
    registry,
    item,
    children,
}: {
    registry: string;
    item: string;
    children: (values: Record<string, unknown>) => ReactNode;
}) {
    return children(use(loadDemoDefaults(registry, item)));
}

/** Inert miniature of the playground, mounted once scrolled into view. */
export function DemoThumbnail({
    registry,
    item,
}: {
    registry: string;
    item: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting) {
                setIsVisible(true);
                observer.disconnect();
            }
        });
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            inert
            className="flex h-36 items-center-safe justify-center overflow-hidden canvas-dots contain-strict"
        >
            {hasDemoModule(registry, item) ? (
                isVisible && (
                    <div
                        style={{ zoom: 0.75 }}
                        className="flex w-full items-center justify-center p-4"
                    >
                        <DemoFrame registry={registry} item={item}>
                            {({ default: Demo }) => (
                                <WithDefaults registry={registry} item={item}>
                                    {(values) => <Demo {...values} />}
                                </WithDefaults>
                            )}
                        </DemoFrame>
                    </div>
                )
            ) : (
                <span className="bg-background px-1.5 text-xs text-muted-foreground">
                    No demo
                </span>
            )}
        </div>
    );
}
