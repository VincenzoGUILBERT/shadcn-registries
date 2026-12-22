import * as React from 'react';
import { cn } from 'cn';

import { Card } from '@/registry/base/ui/card';

function GlassCard({ className, ...props }: React.ComponentProps<typeof Card>) {
    return (
        <Card
            data-slot="glass-card"
            className={cn(
                'bg-(--glass-card-background) backdrop-blur-(--glass-card-blur)',
                className,
            )}
            {...props}
        />
    );
}

export { GlassCard };
