import {
    CalendarDaysIcon,
    GitPullRequestIcon,
    PackageIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';

import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar';
import { Badge } from '@/registry/base/ui/badge';
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from '@/registry/base/ui/hover-card';
import type { DemoExample } from '@/types/registry';

const link =
    'rounded-xs font-medium underline underline-offset-4 outline-none focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring';

export default function Demo(props: Record<string, unknown>) {
    const { delay, ...position } = props as Pick<
        ComponentProps<typeof HoverCardContent>,
        'side' | 'align' | 'sideOffset'
    > & { delay?: number };

    return (
        <HoverCard>
            <HoverCardTrigger delay={delay} href="#profile" className={link}>
                @grace
            </HoverCardTrigger>
            <HoverCardContent {...position}>
                <Profile />
            </HoverCardContent>
        </HoverCard>
    );
}

function Profile() {
    return (
        <div className="flex gap-3">
            <Avatar>
                <AvatarFallback>GH</AvatarFallback>
            </Avatar>
            <div className="grid gap-1">
                <span className="font-medium">Grace Hopper</span>
                <span>Maintains the compiler and the release tooling.</span>
                <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDaysIcon className="size-3.5" />
                    Joined in December 2023
                </span>
            </div>
        </div>
    );
}

const sides = ['top', 'right', 'bottom', 'left'] as const;

const swatches = [
    { name: 'primary', className: 'bg-primary' },
    { name: 'success', className: 'bg-success' },
    { name: 'warning', className: 'bg-warning' },
    { name: 'destructive', className: 'bg-destructive' },
];

export const examples: DemoExample[] = [
    {
        name: 'inline',
        title: 'In running text',
        description: 'The trigger stays a link: touch users simply follow it.',
        render: () => (
            <p className="max-w-md text-sm">
                Reviewed by{' '}
                <HoverCard>
                    <HoverCardTrigger href="#grace" className={link}>
                        Grace Hopper
                    </HoverCardTrigger>
                    <HoverCardContent>
                        <Profile />
                    </HoverCardContent>
                </HoverCard>{' '}
                and merged in{' '}
                <HoverCard>
                    <HoverCardTrigger href="#482" className={link}>
                        #482
                    </HoverCardTrigger>
                    <HoverCardContent className="w-72">
                        <div className="grid gap-2">
                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                <GitPullRequestIcon className="size-3.5" />
                                acme/registry-forge
                            </span>
                            <span className="font-medium">
                                Move toast durations to tokens
                            </span>
                            <span className="flex items-center gap-2">
                                <Badge variant="secondary">Merged</Badge>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    +84 −61 in 3 files
                                </span>
                            </span>
                        </div>
                    </HoverCardContent>
                </HoverCard>{' '}
                last Tuesday.
            </p>
        ),
    },
    {
        name: 'sides',
        title: 'Sides',
        render: () => (
            <div className="flex flex-wrap gap-6 text-sm">
                {sides.map((side) => (
                    <HoverCard key={side}>
                        <HoverCardTrigger
                            delay={100}
                            href="#sides"
                            className={`${link} capitalize`}
                        >
                            {side}
                        </HoverCardTrigger>
                        <HoverCardContent side={side} className="w-52">
                            Opens on the {side}, or on the other side when there
                            is no room.
                        </HoverCardContent>
                    </HoverCard>
                ))}
            </div>
        ),
    },
    {
        name: 'package',
        title: 'Package preview',
        render: () => (
            <HoverCard>
                <HoverCardTrigger
                    href="#package"
                    className={`${link} font-mono text-sm`}
                >
                    @base/button
                </HoverCardTrigger>
                <HoverCardContent align="start" className="w-80">
                    <div className="grid gap-3">
                        <div className="flex items-center gap-3">
                            <span className="flex size-9 items-center justify-center rounded-md bg-muted">
                                <PackageIcon className="size-4" />
                            </span>
                            <span className="grid">
                                <span className="font-medium">Button</span>
                                <span className="text-xs text-muted-foreground">
                                    Updated 2 days ago
                                </span>
                            </span>
                        </div>
                        <p className="text-muted-foreground">
                            Triggers an action. Six variants and eight sizes.
                        </p>
                        <dl className="grid grid-cols-3 gap-2 border-t pt-3 text-center">
                            {[
                                ['Installs', '3,204'],
                                ['Tokens', '18'],
                                ['Errors', '0'],
                            ].map(([label, value]) => (
                                <div key={label} className="grid">
                                    <dd className="font-medium tabular-nums">
                                        {value}
                                    </dd>
                                    <dt className="text-xs text-muted-foreground">
                                        {label}
                                    </dt>
                                </div>
                            ))}
                        </dl>
                    </div>
                </HoverCardContent>
            </HoverCard>
        ),
    },
    {
        name: 'swatches',
        title: 'Colour details',
        description: 'A shorter delay suits dense, exploratory interfaces.',
        render: () => (
            <div className="flex gap-2">
                {swatches.map((swatch) => (
                    <HoverCard key={swatch.name}>
                        <HoverCardTrigger
                            delay={100}
                            closeDelay={0}
                            href="#swatches"
                            aria-label={swatch.name}
                            className={`size-9 rounded-md border outline-none focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring ${swatch.className}`}
                        />
                        <HoverCardContent className="w-44 overflow-hidden p-0">
                            <div className={`h-16 ${swatch.className}`} />
                            <div className="grid gap-0.5 p-3">
                                <span className="font-medium">
                                    {swatch.name}
                                </span>
                                <span className="font-mono text-xs text-muted-foreground">
                                    var(--{swatch.name})
                                </span>
                            </div>
                        </HoverCardContent>
                    </HoverCard>
                ))}
            </div>
        ),
    },
];
