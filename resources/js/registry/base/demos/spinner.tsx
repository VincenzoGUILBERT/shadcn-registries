import { CheckIcon, CloudUploadIcon } from 'lucide-react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/registry/base/ui/empty';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from '@/registry/base/ui/item';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample } from '@/types/registry';

const sizes = {
    xs: 'size-3',
    sm: 'size-3.5',
    default: 'size-4',
    lg: 'size-8',
};

const tones = {
    current: 'text-current',
    muted: 'text-muted-foreground',
    primary: 'text-primary',
    destructive: 'text-destructive',
};

export default function Demo(props: Record<string, unknown>) {
    const {
        size = 'default',
        tone = 'current',
        label,
    } = props as {
        size?: keyof typeof sizes;
        tone?: keyof typeof tones;
        label?: string;
    };

    return (
        <Spinner
            aria-label={label}
            className={`${sizes[size]} ${tones[tone]}`}
        />
    );
}

export const examples: DemoExample[] = [
    {
        name: 'sizes',
        title: 'Sizes',
        description: 'Sized and coloured with utilities, like any icon.',
        render: () => (
            <div className="flex items-center gap-6">
                <Spinner className="size-3" />
                <Spinner />
                <Spinner className="size-6 text-muted-foreground" />
                <Spinner className="size-8 text-primary" />
            </div>
        ),
    },
    {
        name: 'buttons',
        title: 'In buttons and badges',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Button disabled>
                    <Spinner data-icon="inline-start" />
                    Publishing
                </Button>
                <Button variant="outline" disabled>
                    Syncing tokens
                    <Spinner data-icon="inline-end" />
                </Button>
                <Button
                    variant="secondary"
                    size="icon"
                    disabled
                    aria-label="Refreshing"
                >
                    <Spinner />
                </Button>
                <Badge variant="secondary">
                    <Spinner data-icon="inline-start" />
                    Building
                </Badge>
            </div>
        ),
    },
    {
        name: 'pipeline',
        title: 'Pipeline',
        description: 'Marks the step that is running.',
        render: () => (
            <ItemGroup className="max-w-md">
                <Item variant="outline" size="sm" role="listitem">
                    <ItemMedia variant="icon">
                        <CheckIcon className="text-success" />
                    </ItemMedia>
                    <ItemContent>
                        <ItemTitle>Lint</ItemTitle>
                    </ItemContent>
                    <ItemActions className="text-muted-foreground tabular-nums">
                        8s
                    </ItemActions>
                </Item>
                <Item variant="muted" size="sm" role="listitem">
                    <ItemMedia variant="icon">
                        <Spinner />
                    </ItemMedia>
                    <ItemContent>
                        <ItemTitle>Build registry</ItemTitle>
                        <ItemDescription>
                            Compiling 41 of 63 items
                        </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Button size="sm" variant="outline">
                            Cancel
                        </Button>
                    </ItemActions>
                </Item>
                <Item
                    variant="outline"
                    size="sm"
                    role="listitem"
                    className="text-muted-foreground"
                >
                    <ItemMedia variant="icon">
                        <CloudUploadIcon />
                    </ItemMedia>
                    <ItemContent>
                        <ItemTitle>Deploy</ItemTitle>
                    </ItemContent>
                    <ItemActions>Waiting</ItemActions>
                </Item>
            </ItemGroup>
        ),
    },
    {
        name: 'page',
        title: 'Loading view',
        render: () => (
            <Empty className="border">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <Spinner />
                    </EmptyMedia>
                    <EmptyTitle>Drafting your component</EmptyTitle>
                    <EmptyDescription>
                        This usually takes less than a minute. You can leave the
                        page.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button variant="outline" size="sm">
                        Cancel
                    </Button>
                </EmptyContent>
            </Empty>
        ),
    },
];
