import {
    CircleCheckIcon,
    GitPullRequestIcon,
    InfoIcon,
    KeyRoundIcon,
    TriangleAlertIcon,
} from 'lucide-react';

import {
    Alert,
    AlertAction,
    AlertDescription,
    AlertTitle,
} from '@/registry/base/ui/alert';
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
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    variant?: 'default' | 'destructive';
    title?: string;
    description?: string;
    icon?: boolean;
    action?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { variant, title, description, icon, action } =
        props as PlaygroundProps;

    return (
        <Alert variant={variant} className="w-full max-w-lg">
            {icon &&
                (variant === 'destructive' ? (
                    <TriangleAlertIcon />
                ) : (
                    <CircleCheckIcon />
                ))}
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>{description}</AlertDescription>
            {action && (
                <AlertAction>
                    <Button size="xs" variant="outline">
                        View
                    </Button>
                </AlertAction>
            )}
        </Alert>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        render: () => (
            <div className="grid w-full max-w-lg gap-3">
                <Alert>
                    <InfoIcon />
                    <AlertTitle>Token names changed in this release</AlertTitle>
                    <AlertDescription>
                        Overrides of the old names are ignored until you rename
                        them.
                    </AlertDescription>
                </Alert>
                <Alert variant="destructive">
                    <TriangleAlertIcon />
                    <AlertTitle>Publishing failed</AlertTitle>
                    <AlertDescription>
                        Three components still contain hard-coded colours.
                    </AlertDescription>
                </Alert>
            </div>
        ),
    },
    {
        name: 'content',
        title: 'Title or description only',
        description: 'Every part is optional; the grid adapts to what is left.',
        render: () => (
            <div className="grid w-full max-w-lg gap-3">
                <Alert>
                    <CircleCheckIcon />
                    <AlertTitle>All 63 components pass the linter</AlertTitle>
                </Alert>
                <Alert>
                    <AlertDescription>
                        You are viewing an archived registry. Restore it to make
                        changes.
                    </AlertDescription>
                </Alert>
            </div>
        ),
    },
    {
        name: 'with-action',
        title: 'With action',
        description:
            'AlertAction sits in the top corner and reserves its room.',
        render: () => (
            <div className="grid w-full max-w-lg gap-3">
                <Alert>
                    <GitPullRequestIcon />
                    <AlertTitle>Review requested</AlertTitle>
                    <AlertDescription>
                        Grace asked you to review the sunset preset.
                    </AlertDescription>
                    <AlertAction>
                        <Button size="xs">Review</Button>
                    </AlertAction>
                </Alert>
                <Alert>
                    <InfoIcon />
                    <AlertTitle>Weekly digest</AlertTitle>
                    <AlertDescription>
                        Four items were updated since Monday.
                    </AlertDescription>
                    <AlertAction>
                        <Badge variant="secondary">New</Badge>
                    </AlertAction>
                </Alert>
            </div>
        ),
    },
    {
        name: 'rich-description',
        title: 'Links and lists',
        render: () => (
            <Alert variant="destructive" className="w-full max-w-lg">
                <TriangleAlertIcon />
                <AlertTitle>Payment could not be processed</AlertTitle>
                <AlertDescription>
                    <p>
                        Check the card on file, or{' '}
                        <a href="#billing">update your billing details</a>.
                    </p>
                    <ul className="list-inside list-disc">
                        <li>The card may have expired</li>
                        <li>The billing address may not match</li>
                    </ul>
                </AlertDescription>
            </Alert>
        ),
    },
    {
        name: 'in-form',
        title: 'Above a form',
        description: 'A failed submission explained next to its fields.',
        render: () => (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Connect a registry</CardTitle>
                    <CardDescription>
                        Private registries need an access token.
                    </CardDescription>
                </CardHeader>
                <CardContent className="gap-4">
                    <Alert variant="destructive">
                        <KeyRoundIcon />
                        <AlertTitle>Token rejected</AlertTitle>
                        <AlertDescription>
                            It expired on 3 December. Generate a new one and try
                            again.
                        </AlertDescription>
                    </Alert>
                    <div className="grid gap-2">
                        <Label htmlFor="alert-demo-token">Access token</Label>
                        <Input
                            id="alert-demo-token"
                            defaultValue="rf_live_8c21"
                            aria-invalid
                            className="font-mono"
                        />
                    </div>
                </CardContent>
                <CardFooter className="justify-end">
                    <Button>Connect</Button>
                </CardFooter>
            </Card>
        ),
    },
];
