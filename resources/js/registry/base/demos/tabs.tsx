import {
    BellIcon,
    CodeIcon,
    EyeIcon,
    KeyRoundIcon,
    PaletteIcon,
    UserIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/registry/base/ui/tabs';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    variant?: ComponentProps<typeof TabsList>['variant'];
    orientation?: 'horizontal' | 'vertical';
    icons?: boolean;
    disabled?: boolean;
}

const panels = [
    {
        value: 'preview',
        title: 'Preview',
        icon: EyeIcon,
        body: 'The component as it renders with the current preset.',
    },
    {
        value: 'code',
        title: 'Code',
        icon: CodeIcon,
        body: 'The source file that is copied into your project.',
    },
    {
        value: 'tokens',
        title: 'Tokens',
        icon: PaletteIcon,
        body: 'The variables you can override without touching the source.',
    },
];

export default function Demo(props: Record<string, unknown>) {
    const { variant, orientation, icons, disabled } = props as PlaygroundProps;

    return (
        <Tabs
            defaultValue="preview"
            orientation={orientation}
            className="w-full max-w-md"
        >
            <TabsList variant={variant}>
                {panels.map(({ value, title, icon: Icon }, index) => (
                    <TabsTrigger
                        key={value}
                        value={value}
                        disabled={disabled && index === panels.length - 1}
                    >
                        {icons && <Icon />}
                        {title}
                    </TabsTrigger>
                ))}
            </TabsList>
            {panels.map(({ value, body }) => (
                <TabsContent
                    key={value}
                    value={value}
                    className="rounded-lg border p-4 text-muted-foreground"
                >
                    {body}
                </TabsContent>
            ))}
        </Tabs>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        description:
            'Segmented for a small choice, underlined for page sections.',
        render: () => (
            <div className="grid gap-6">
                <Tabs defaultValue="week">
                    <TabsList>
                        <TabsTrigger value="day">Day</TabsTrigger>
                        <TabsTrigger value="week">Week</TabsTrigger>
                        <TabsTrigger value="month">Month</TabsTrigger>
                    </TabsList>
                </Tabs>
                <Tabs defaultValue="overview">
                    <TabsList variant="line">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="activity">Activity</TabsTrigger>
                        <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
        ),
    },
    {
        name: 'with-count',
        title: 'With counts',
        description: 'A badge inside the trigger, on a full-width list.',
        render: () => (
            <Tabs defaultValue="open" className="w-full max-w-md">
                <TabsList variant="line" className="w-full border-b">
                    <TabsTrigger value="open">
                        Open <Badge variant="secondary">12</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="merged">
                        Merged <Badge variant="secondary">148</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="closed">
                        Closed <Badge variant="secondary">9</Badge>
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="open" className="py-2">
                    Twelve pull requests are waiting for a review.
                </TabsContent>
                <TabsContent value="merged" className="py-2">
                    148 pull requests were merged this quarter.
                </TabsContent>
                <TabsContent value="closed" className="py-2">
                    Nine pull requests were closed without merging.
                </TabsContent>
            </Tabs>
        ),
    },
    {
        name: 'vertical',
        title: 'Vertical',
        description: 'The list sits beside the panel, as in a settings page.',
        render: () => (
            <Tabs
                defaultValue="notifications"
                orientation="vertical"
                className="w-full max-w-lg gap-6"
            >
                <TabsList variant="line" className="w-36">
                    <TabsTrigger value="account">
                        <UserIcon /> Account
                    </TabsTrigger>
                    <TabsTrigger value="notifications">
                        <BellIcon /> Notifications
                    </TabsTrigger>
                    <TabsTrigger value="access">
                        <KeyRoundIcon /> Access
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="account" className="grid gap-1">
                    <p className="font-medium">Account</p>
                    <p className="text-muted-foreground">
                        Your name, picture and language.
                    </p>
                </TabsContent>
                <TabsContent
                    value="notifications"
                    className="grid content-start gap-1"
                >
                    <p className="font-medium">Notifications</p>
                    <p className="text-muted-foreground">
                        You get an email when a review is requested and when a
                        deployment fails.
                    </p>
                </TabsContent>
                <TabsContent value="access" className="grid gap-1">
                    <p className="font-medium">Access</p>
                    <p className="text-muted-foreground">
                        Two keys can publish to this registry.
                    </p>
                </TabsContent>
            </Tabs>
        ),
    },
    {
        name: 'states',
        title: 'Disabled',
        render: () => (
            <Tabs defaultValue="monthly">
                <TabsList>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    <TabsTrigger value="yearly">Yearly</TabsTrigger>
                    <TabsTrigger value="lifetime" disabled>
                        Lifetime
                    </TabsTrigger>
                </TabsList>
            </Tabs>
        ),
    },
    {
        name: 'forms',
        title: 'Switching forms',
        description: 'Each tab holds a self-contained card.',
        render: () => (
            <Tabs defaultValue="profile" className="w-full max-w-sm">
                <TabsList className="w-full">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="password">Password</TabsTrigger>
                </TabsList>
                <TabsContent value="profile">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile</CardTitle>
                            <CardDescription>
                                Shown next to your comments and commits.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Label htmlFor="tabs-demo-name">Display name</Label>
                            <Input
                                id="tabs-demo-name"
                                defaultValue="Ada Lovelace"
                            />
                        </CardContent>
                        <CardFooter>
                            <Button>Save profile</Button>
                        </CardFooter>
                    </Card>
                </TabsContent>
                <TabsContent value="password">
                    <Card>
                        <CardHeader>
                            <CardTitle>Password</CardTitle>
                            <CardDescription>
                                Changing it signs you out everywhere else.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Label htmlFor="tabs-demo-password">
                                New password
                            </Label>
                            <Input id="tabs-demo-password" type="password" />
                        </CardContent>
                        <CardFooter>
                            <Button>Change password</Button>
                        </CardFooter>
                    </Card>
                </TabsContent>
            </Tabs>
        ),
    },
];
