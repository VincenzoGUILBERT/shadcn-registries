import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { TabsList, TabsTrigger } from '@/registry/base/ui/tabs';

/** Tab strip sized to the panel headers, underline flush with the border. */
export function PanelTabsList({
    className,
    ...props
}: ComponentProps<typeof TabsList>) {
    return (
        <TabsList
            variant="line"
            className={cn(
                'w-full shrink-0 justify-start gap-0 border-b border-border p-0 px-1 group-data-horizontal/tabs:h-9',
                className,
            )}
            {...props}
        />
    );
}

export function PanelTab({
    className,
    count,
    children,
    ...props
}: ComponentProps<typeof TabsTrigger> & { count?: number }) {
    return (
        <TabsTrigger
            className={cn(
                'h-full flex-none px-2.5 text-xs group-data-horizontal/tabs:after:bottom-0 focus-visible:ring-inset',
                className,
            )}
            {...props}
        >
            {children}
            {count !== undefined && (
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {count}
                </span>
            )}
        </TabsTrigger>
    );
}
