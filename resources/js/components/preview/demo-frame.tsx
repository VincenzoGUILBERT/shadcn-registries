import { CircleAlertIcon, ComponentIcon } from 'lucide-react';
import { Suspense, use } from 'react';
import type { ReactNode } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { ErrorBoundary } from '@/components/common/error-boundary';
import { loadDemo } from '@/lib/demos';
import { Button } from '@/registry/base/ui/button';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample, DemoModule } from '@/types/registry';

function DemoError({ error, retry }: { error: Error; retry: () => void }) {
    return (
        <div role="alert" className="grid w-full max-w-lg gap-2 p-4 text-xs">
            <p className="flex items-center gap-1.5 font-medium text-destructive">
                <CircleAlertIcon className="size-3.5" />
                This demo threw while rendering
            </p>
            <pre className="max-h-40 overflow-auto rounded-md border border-border bg-muted p-2 font-mono whitespace-pre-wrap">
                {error.message}
            </pre>
            <Button
                variant="outline"
                size="xs"
                className="w-fit"
                onClick={retry}
            >
                Render again
            </Button>
        </div>
    );
}

/** Keeps a broken demo from taking the page down with it. */
export function DemoBoundary({ children }: { children: ReactNode }) {
    return (
        <ErrorBoundary
            fallback={(error, retry) => (
                <DemoError error={error} retry={retry} />
            )}
        >
            {children}
        </ErrorBoundary>
    );
}

interface DemoFrameProps {
    registry: string;
    item: string;
    children: (demo: DemoModule) => ReactNode;
}

function LoadedDemo({
    promise,
    children,
}: {
    promise: Promise<DemoModule>;
    children: DemoFrameProps['children'];
}) {
    return children(use(promise));
}

/** Loads the demo module of an item and hands it to `children`. */
export function DemoFrame({ registry, item, children }: DemoFrameProps) {
    const promise = loadDemo(registry, item);

    if (!promise) {
        return (
            <EmptyState
                icon={ComponentIcon}
                title="No demo yet"
                description={
                    <>
                        Add <code className="font-mono">demos/{item}.tsx</code>{' '}
                        to the {registry} registry to preview this component
                        here.
                    </>
                }
            />
        );
    }

    return (
        <DemoBoundary key={`${registry}/${item}`}>
            <Suspense fallback={<Spinner className="size-4 opacity-50" />}>
                <LoadedDemo promise={promise}>{children}</LoadedDemo>
            </Suspense>
        </DemoBoundary>
    );
}

/** Mounted as a component so that hooks used by `render` have an owner. */
export function ExampleView({ render }: Pick<DemoExample, 'render'>) {
    return render();
}
