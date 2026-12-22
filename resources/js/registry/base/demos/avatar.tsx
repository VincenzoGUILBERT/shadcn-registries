import { CheckIcon, PlusIcon, UsersIcon } from 'lucide-react';

import {
    Avatar,
    AvatarBadge,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupCount,
    AvatarImage,
} from '@/registry/base/ui/avatar';
import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import type { DemoExample } from '@/types/registry';

const picture =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

interface PlaygroundProps {
    size?: 'default' | 'sm' | 'lg';
    fallback?: string;
    image?: boolean;
    badge?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { size, fallback, image, badge } = props as PlaygroundProps;

    return (
        <Avatar size={size}>
            {image && (
                <AvatarImage
                    src={picture}
                    alt="Ada Lovelace"
                    className="bg-linear-to-br from-chart-1 to-chart-3"
                />
            )}
            <AvatarFallback>{fallback}</AvatarFallback>
            {badge && (
                <AvatarBadge>
                    <CheckIcon />
                </AvatarBadge>
            )}
        </Avatar>
    );
}

const members = [
    {
        initials: 'AL',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        role: 'Owner',
        online: true,
        gradient: 'bg-linear-to-br from-chart-1 to-chart-3',
    },
    {
        initials: 'GH',
        name: 'Grace Hopper',
        email: 'grace@example.com',
        role: 'Maintainer',
        online: true,
        gradient: null,
    },
    {
        initials: 'AT',
        name: 'Alan Turing',
        email: 'alan@example.com',
        role: 'Viewer',
        online: false,
        gradient: 'bg-linear-to-tr from-chart-4 to-chart-2',
    },
];

export const examples: DemoExample[] = [
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex items-center gap-4">
                {(['sm', 'default', 'lg'] as const).map((size) => (
                    <Avatar key={size} size={size}>
                        <AvatarFallback>AL</AvatarFallback>
                    </Avatar>
                ))}
            </div>
        ),
    },
    {
        name: 'image',
        title: 'Image and fallback',
        description:
            'The fallback shows while the picture loads, and stays when it fails.',
        render: () => (
            <div className="flex items-center gap-4">
                <Avatar size="lg">
                    <AvatarImage
                        src={picture}
                        alt="Ada Lovelace"
                        className="bg-linear-to-br from-chart-1 to-chart-3"
                    />
                    <AvatarFallback>AL</AvatarFallback>
                </Avatar>
                <Avatar size="lg">
                    <AvatarFallback>GH</AvatarFallback>
                </Avatar>
                <Avatar size="lg">
                    <AvatarFallback>
                        <UsersIcon className="size-4" />
                    </AvatarFallback>
                </Avatar>
            </div>
        ),
    },
    {
        name: 'badge',
        title: 'With badge',
        description: 'A dot on sm, an icon from the default size up.',
        render: () => (
            <div className="flex items-center gap-4">
                <Avatar size="sm">
                    <AvatarFallback>AL</AvatarFallback>
                    <AvatarBadge />
                </Avatar>
                <Avatar>
                    <AvatarFallback>GH</AvatarFallback>
                    <AvatarBadge className="bg-success" />
                </Avatar>
                <Avatar size="lg">
                    <AvatarFallback>AT</AvatarFallback>
                    <AvatarBadge>
                        <CheckIcon />
                    </AvatarBadge>
                </Avatar>
            </div>
        ),
    },
    {
        name: 'group',
        title: 'Group',
        description: 'The counter follows the size of the avatars.',
        render: () => (
            <div className="flex flex-wrap items-center gap-8">
                <AvatarGroup>
                    {members.map((member) => (
                        <Avatar key={member.initials} size="sm">
                            <AvatarFallback>{member.initials}</AvatarFallback>
                        </Avatar>
                    ))}
                    <AvatarGroupCount className="text-xs">+4</AvatarGroupCount>
                </AvatarGroup>
                <AvatarGroup>
                    {members.map((member) => (
                        <Avatar key={member.initials}>
                            {member.gradient && (
                                <AvatarImage
                                    src={picture}
                                    alt={member.name}
                                    className={member.gradient}
                                />
                            )}
                            <AvatarFallback>{member.initials}</AvatarFallback>
                        </Avatar>
                    ))}
                    <AvatarGroupCount>+12</AvatarGroupCount>
                </AvatarGroup>
                <AvatarGroup>
                    {members.map((member) => (
                        <Avatar key={member.initials} size="lg">
                            <AvatarFallback>{member.initials}</AvatarFallback>
                        </Avatar>
                    ))}
                    <AvatarGroupCount>
                        <PlusIcon />
                    </AvatarGroupCount>
                </AvatarGroup>
            </div>
        ),
    },
    {
        name: 'members',
        title: 'Member list',
        render: () => (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Members</CardTitle>
                    <CardDescription>
                        Three people can edit this registry.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="grid gap-4">
                        {members.map((member) => (
                            <li
                                key={member.initials}
                                className="flex items-center gap-3"
                            >
                                <Avatar>
                                    {member.gradient && (
                                        <AvatarImage
                                            src={picture}
                                            alt=""
                                            className={member.gradient}
                                        />
                                    )}
                                    <AvatarFallback>
                                        {member.initials}
                                    </AvatarFallback>
                                    {member.online && (
                                        <AvatarBadge className="bg-success" />
                                    )}
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">
                                        {member.name}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {member.email}
                                    </p>
                                </div>
                                <Badge variant="outline">{member.role}</Badge>
                            </li>
                        ))}
                    </ul>
                    <Button variant="outline" size="sm" className="mt-2">
                        <PlusIcon data-icon="inline-start" />
                        Invite
                    </Button>
                </CardContent>
            </Card>
        ),
    },
];
