import {
    CircleAlertIcon,
    CircleCheckIcon,
    CircleDashedIcon,
    CirclePauseIcon,
    CircleXIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Spinner } from '@/registry/base/ui/spinner';
import type { DraftStatus as Status } from '@/types/studio';

const statuses: Record<
    Exclude<Status, 'generating'>,
    { label: string; icon: LucideIcon; className: string }
> = {
    new: {
        label: 'Not started',
        icon: CircleDashedIcon,
        className: 'text-muted-foreground',
    },
    ready: {
        label: 'Ready',
        icon: CircleCheckIcon,
        className: 'text-success',
    },
    failing: {
        label: 'Has errors',
        icon: CircleXIcon,
        className: 'text-destructive',
    },
    stopped: {
        label: 'Stopped',
        icon: CirclePauseIcon,
        className: 'text-muted-foreground',
    },
    error: {
        label: 'Interrupted',
        icon: CircleAlertIcon,
        className: 'text-warning',
    },
};

export function DraftStatus({ status }: { status: Status }) {
    if (status === 'generating') {
        return (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs whitespace-nowrap">
                <Spinner className="size-3.5" />
                Generating
            </span>
        );
    }

    const { label, icon: Icon, className } = statuses[status];

    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1 text-xs whitespace-nowrap ${className}`}
        >
            <Icon className="size-3.5" aria-hidden />
            {label}
        </span>
    );
}
