import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/registry/base/ui/empty';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: ReactNode;
    children?: ReactNode;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    children,
}: EmptyStateProps) {
    return (
        <Empty className="gap-3 p-8">
            <EmptyHeader className="gap-1">
                <EmptyMedia className="text-muted-foreground">
                    <Icon className="size-5" strokeWidth={1.5} />
                </EmptyMedia>
                <EmptyTitle className="text-sm tracking-normal">
                    {title}
                </EmptyTitle>
                <EmptyDescription className="text-xs">
                    {description}
                </EmptyDescription>
            </EmptyHeader>
            {children && <EmptyContent>{children}</EmptyContent>}
        </Empty>
    );
}
