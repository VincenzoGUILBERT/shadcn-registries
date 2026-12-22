import {
    ArrowUpRightIcon,
    CheckIcon,
    CircleDotIcon,
    GitPullRequestIcon,
    TriangleAlertIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';

import { Badge } from '@/registry/base/ui/badge';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { children, icon, ...rest } = props as ComponentProps<
        typeof Badge
    > & { icon?: boolean };

    return (
        <Badge {...rest}>
            {icon && <CircleDotIcon data-icon="inline-start" />}
            {children}
        </Badge>
    );
}

const pullRequests = [
    { title: 'Split token tiers', status: 'Merged', variant: 'default' },
    { title: 'Add sunset preset', status: 'In review', variant: 'secondary' },
    { title: 'Drop legacy theme', status: 'Blocked', variant: 'destructive' },
    { title: 'Document radius scale', status: 'Draft', variant: 'outline' },
] as const;

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="ghost">Ghost</Badge>
                <Badge variant="link">Link</Badge>
            </div>
        ),
    },
    {
        name: 'with-icon',
        title: 'With icon',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Badge>
                    <CheckIcon data-icon="inline-start" />
                    Published
                </Badge>
                <Badge variant="secondary">
                    <Spinner data-icon="inline-start" />
                    Building
                </Badge>
                <Badge variant="destructive">
                    <TriangleAlertIcon data-icon="inline-start" />3 errors
                </Badge>
            </div>
        ),
    },
    {
        name: 'counts',
        title: 'Counts',
        description: 'Tabular figures keep the width stable while counting.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Badge className="min-w-5 px-1 tabular-nums">8</Badge>
                <Badge
                    variant="destructive"
                    className="min-w-5 px-1 tabular-nums"
                >
                    99+
                </Badge>
                <Badge variant="outline" className="font-mono">
                    v2.4.0
                </Badge>
            </div>
        ),
    },
    {
        name: 'as-link',
        title: 'As a link',
        description: 'Links get a hover state that static badges do not have.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Badge render={<a href="#release" />}>
                    Release notes
                    <ArrowUpRightIcon data-icon="inline-end" />
                </Badge>
                <Badge variant="outline" render={<a href="#changelog" />}>
                    Changelog
                    <ArrowUpRightIcon data-icon="inline-end" />
                </Badge>
            </div>
        ),
    },
    {
        name: 'in-a-list',
        title: 'In a list',
        render: () => (
            <ul className="w-full max-w-sm divide-y text-sm">
                {pullRequests.map((pullRequest) => (
                    <li
                        key={pullRequest.title}
                        className="flex items-center gap-2 py-2.5"
                    >
                        <GitPullRequestIcon className="size-4 text-muted-foreground" />
                        <span className="flex-1 truncate">
                            {pullRequest.title}
                        </span>
                        <Badge variant={pullRequest.variant}>
                            {pullRequest.status}
                        </Badge>
                    </li>
                ))}
            </ul>
        ),
    },
];
