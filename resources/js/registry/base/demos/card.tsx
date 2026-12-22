import { ArrowUpRightIcon, EllipsisIcon, GitCommitIcon } from 'lucide-react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    size?: 'default' | 'sm';
    title?: string;
    description?: string;
    action?: boolean;
    footer?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { size, title, description, action, footer } =
        props as PlaygroundProps;

    return (
        <Card size={size} className="w-full max-w-sm">
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
                {action && (
                    <CardAction>
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="More options"
                        >
                            <EllipsisIcon />
                        </Button>
                    </CardAction>
                )}
            </CardHeader>
            <CardContent>
                <Label htmlFor="card-demo-name">Name</Label>
                <Input id="card-demo-name" defaultValue="registry-forge" />
            </CardContent>
            {footer && (
                <CardFooter className="justify-end gap-2">
                    <Button variant="outline">Cancel</Button>
                    <Button>Save</Button>
                </CardFooter>
            )}
        </Card>
    );
}

const metrics = [
    { label: 'Installs', value: '12,480', change: '+8.2%' },
    { label: 'Active registries', value: '37', change: '+3' },
    { label: 'Lint errors', value: '0', change: '-14' },
];

export const examples: DemoExample[] = [
    {
        name: 'form',
        title: 'Form',
        description: 'Header, content and a full-width footer action.',
        render: () => (
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Sign in</CardTitle>
                    <CardDescription>
                        Use the email attached to your workspace.
                    </CardDescription>
                    <CardAction>
                        <Button variant="link" size="sm">
                            Sign up
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className="gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="card-demo-email">Email</Label>
                        <Input
                            id="card-demo-email"
                            type="email"
                            placeholder="ada@example.com"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="card-demo-password">Password</Label>
                        <Input id="card-demo-password" type="password" />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full">Sign in</Button>
                </CardFooter>
            </Card>
        ),
    },
    {
        name: 'metrics',
        title: 'Small size',
        description: 'size="sm" tightens the padding for dashboards.',
        render: () => (
            <div className="grid w-full gap-4 sm:grid-cols-3">
                {metrics.map((metric) => (
                    <Card key={metric.label} size="sm">
                        <CardHeader>
                            <CardDescription>{metric.label}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-row items-baseline justify-between">
                            <span className="text-2xl font-semibold tabular-nums">
                                {metric.value}
                            </span>
                            <span className="text-xs text-muted-foreground tabular-nums">
                                {metric.change}
                            </span>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ),
    },
    {
        name: 'media',
        title: 'With media',
        description: 'A leading image bleeds to the edges of the card.',
        render: () => (
            <Card className="w-full max-w-sm">
                <img
                    alt=""
                    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"
                    className="aspect-video w-full bg-linear-to-br from-primary to-chart-3 object-cover"
                />
                <CardHeader>
                    <CardTitle>Token tiers, explained</CardTitle>
                    <CardDescription>
                        How a single primitive reaches sixty-three components.
                    </CardDescription>
                </CardHeader>
                <CardFooter className="justify-between">
                    <Badge variant="secondary">Guide</Badge>
                    <Button variant="ghost" size="sm">
                        Read
                        <ArrowUpRightIcon data-icon="inline-end" />
                    </Button>
                </CardFooter>
            </Card>
        ),
    },
    {
        name: 'divided',
        title: 'Divided regions',
        description:
            'border-b on the header and border-t on the footer restore their padding.',
        render: () => (
            <Card className="w-full max-w-sm">
                <CardHeader className="border-b">
                    <CardTitle>Latest deployment</CardTitle>
                    <CardDescription>Production, 4 minutes ago</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="flex items-center gap-2 font-mono text-xs">
                        <GitCommitIcon className="size-4 text-muted-foreground" />
                        47da7d9
                    </p>
                    <p>Move shadcn components into the base registry.</p>
                </CardContent>
                <CardFooter className="justify-between border-t">
                    <Badge>Live</Badge>
                    <Button variant="outline" size="sm">
                        Roll back
                    </Button>
                </CardFooter>
            </Card>
        ),
    },
];
