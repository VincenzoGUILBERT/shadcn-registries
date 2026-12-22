import {
    BadgeCheckIcon,
    ChevronRightIcon,
    DatabaseIcon,
    DownloadIcon,
    EllipsisIcon,
    KeyRoundIcon,
    MailIcon,
    MonitorIcon,
    SmartphoneIcon,
} from 'lucide-react';
import { Fragment } from 'react';

import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar';
import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemFooter,
    ItemGroup,
    ItemHeader,
    ItemMedia,
    ItemSeparator,
    ItemTitle,
} from '@/registry/base/ui/item';
import type { DemoExample } from '@/types/registry';

const picture =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

interface PlaygroundProps {
    variant?: 'default' | 'outline' | 'muted';
    size?: 'default' | 'sm' | 'xs';
    media?: 'default' | 'icon' | 'image';
    title?: string;
    description?: string;
    actions?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { variant, size, media, title, description, actions } =
        props as PlaygroundProps;

    return (
        <Item variant={variant} size={size} className="max-w-md">
            <ItemMedia variant={media}>
                {media === 'image' ? (
                    <img
                        alt=""
                        src={picture}
                        className="bg-linear-to-br from-chart-1 to-chart-3"
                    />
                ) : (
                    <DatabaseIcon />
                )}
            </ItemMedia>
            <ItemContent>
                <ItemTitle>{title}</ItemTitle>
                <ItemDescription>{description}</ItemDescription>
            </ItemContent>
            {actions && (
                <ItemActions>
                    <Button variant="outline" size="sm">
                        Manage
                    </Button>
                </ItemActions>
            )}
        </Item>
    );
}

const people = [
    { initials: 'AL', name: 'Ada Lovelace', email: 'ada@example.com' },
    { initials: 'GH', name: 'Grace Hopper', email: 'grace@example.com' },
    { initials: 'AT', name: 'Alan Turing', email: 'alan@example.com' },
];

const releases = [
    {
        name: 'Liquid glass',
        gradient: 'bg-linear-to-br from-chart-2 to-chart-4',
        size: '18 components',
    },
    {
        name: 'Motion',
        gradient: 'bg-linear-to-br from-chart-1 to-chart-5',
        size: '24 components',
    },
    {
        name: 'Base',
        gradient: 'bg-linear-to-br from-primary to-chart-3',
        size: '63 components',
    },
];

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        render: () => (
            <div className="grid w-full max-w-md gap-3">
                <Item>
                    <ItemContent>
                        <ItemTitle>Default</ItemTitle>
                        <ItemDescription>
                            No frame, for rows inside another surface.
                        </ItemDescription>
                    </ItemContent>
                </Item>
                <Item variant="outline">
                    <ItemContent>
                        <ItemTitle>Outline</ItemTitle>
                        <ItemDescription>
                            A border for rows that stand alone.
                        </ItemDescription>
                    </ItemContent>
                </Item>
                <Item variant="muted">
                    <ItemContent>
                        <ItemTitle>Muted</ItemTitle>
                        <ItemDescription>
                            A soft fill for secondary information.
                        </ItemDescription>
                    </ItemContent>
                </Item>
            </div>
        ),
    },
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="grid w-full max-w-md gap-3">
                {(['default', 'sm', 'xs'] as const).map((size) => (
                    <Item key={size} variant="outline" size={size}>
                        <ItemMedia variant="icon">
                            <MailIcon />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Email notifications</ItemTitle>
                            <ItemDescription>
                                Sent to ada@example.com
                            </ItemDescription>
                        </ItemContent>
                        <ItemActions>
                            <Badge variant="secondary">On</Badge>
                        </ItemActions>
                    </Item>
                ))}
            </div>
        ),
    },
    {
        name: 'links',
        title: 'As links',
        description:
            'Rendered as an anchor, the row reacts to hover and focus.',
        render: () => (
            <div className="grid w-full max-w-md gap-3">
                <Item variant="outline" render={<a href="#two-factor" />}>
                    <ItemMedia variant="icon">
                        <KeyRoundIcon />
                    </ItemMedia>
                    <ItemContent>
                        <ItemTitle>Two-factor authentication</ItemTitle>
                        <ItemDescription>
                            Protect your account with a second step.
                        </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <ChevronRightIcon className="size-4 text-muted-foreground" />
                    </ItemActions>
                </Item>
                <Item
                    variant="muted"
                    size="sm"
                    render={<a href="#verification" />}
                >
                    <ItemMedia variant="icon">
                        <BadgeCheckIcon />
                    </ItemMedia>
                    <ItemContent>
                        <ItemTitle>Your domain is verified</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                        <ChevronRightIcon className="size-4 text-muted-foreground" />
                    </ItemActions>
                </Item>
            </div>
        ),
    },
    {
        name: 'group',
        title: 'Group with separators',
        render: () => (
            <ItemGroup className="max-w-md gap-0 rounded-lg border">
                {people.map((person, index) => (
                    <Fragment key={person.email}>
                        {index > 0 && <ItemSeparator className="my-0" />}
                        <Item size="sm" role="listitem">
                            <ItemMedia>
                                <Avatar>
                                    <AvatarFallback>
                                        {person.initials}
                                    </AvatarFallback>
                                </Avatar>
                            </ItemMedia>
                            <ItemContent className="gap-0">
                                <ItemTitle>{person.name}</ItemTitle>
                                <ItemDescription>
                                    {person.email}
                                </ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <Button
                                    size="icon-sm"
                                    variant="ghost"
                                    aria-label={`Options for ${person.name}`}
                                >
                                    <EllipsisIcon />
                                </Button>
                            </ItemActions>
                        </Item>
                    </Fragment>
                ))}
            </ItemGroup>
        ),
    },
    {
        name: 'header-footer',
        title: 'Header, image and footer',
        render: () => (
            <div className="grid w-full gap-4 sm:grid-cols-3">
                {releases.map((release) => (
                    <Item key={release.name} variant="outline">
                        <ItemHeader>
                            <img
                                alt=""
                                src={picture}
                                className={`aspect-video w-full rounded-sm object-cover ${release.gradient}`}
                            />
                        </ItemHeader>
                        <ItemContent>
                            <ItemTitle>{release.name}</ItemTitle>
                            <ItemDescription>{release.size}</ItemDescription>
                        </ItemContent>
                        <ItemFooter>
                            <Badge variant="outline">1.4.0</Badge>
                            <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label={`Download ${release.name}`}
                            >
                                <DownloadIcon />
                            </Button>
                        </ItemFooter>
                    </Item>
                ))}
            </div>
        ),
    },
    {
        name: 'sessions',
        title: 'Active sessions',
        render: () => (
            <ItemGroup className="max-w-lg">
                <Item variant="outline" size="sm" role="listitem">
                    <ItemMedia variant="icon">
                        <MonitorIcon />
                    </ItemMedia>
                    <ItemContent>
                        <ItemTitle>
                            Chrome on Linux
                            <Badge variant="secondary">This device</Badge>
                        </ItemTitle>
                        <ItemDescription>Lyon, active now</ItemDescription>
                    </ItemContent>
                </Item>
                <Item variant="outline" size="sm" role="listitem">
                    <ItemMedia variant="icon">
                        <SmartphoneIcon />
                    </ItemMedia>
                    <ItemContent>
                        <ItemTitle>Safari on iPhone</ItemTitle>
                        <ItemDescription>
                            Paris, last seen yesterday
                        </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                        <Button variant="destructive" size="sm">
                            Sign out
                        </Button>
                    </ItemActions>
                </Item>
            </ItemGroup>
        ),
    },
];
