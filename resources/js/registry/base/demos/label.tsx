import { CircleHelpIcon, GlobeIcon, LockIcon } from 'lucide-react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import { Checkbox } from '@/registry/base/ui/checkbox';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import { Switch } from '@/registry/base/ui/switch';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/registry/base/ui/tooltip';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    children?: string;
    required?: boolean;
    disabled?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { children, required, disabled } = props as PlaygroundProps;

    return (
        <div
            className="group grid w-full max-w-xs gap-2"
            data-disabled={disabled || undefined}
        >
            <Label htmlFor="label-demo-playground">
                {children}
                {required && (
                    <span aria-hidden className="text-destructive">
                        *
                    </span>
                )}
            </Label>
            <Input
                id="label-demo-playground"
                defaultValue="Acme design"
                required={required}
                disabled={disabled}
            />
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'with-controls',
        title: 'Beside a control',
        description: 'Clicking the label toggles the control.',
        render: () => (
            <div className="grid gap-4">
                <div className="flex items-center gap-3">
                    <Checkbox id="label-demo-terms" defaultChecked />
                    <Label htmlFor="label-demo-terms">
                        Keep me signed in on this device
                    </Label>
                </div>
                <div className="flex items-center gap-3">
                    <Switch id="label-demo-preview" />
                    <Label htmlFor="label-demo-preview">
                        Open previews in a new tab
                    </Label>
                </div>
            </div>
        ),
    },
    {
        name: 'with-icon',
        title: 'With icon',
        render: () => (
            <div className="grid w-full max-w-xs gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="label-demo-domain">
                        <GlobeIcon className="size-4 text-muted-foreground" />
                        Domain
                    </Label>
                    <Input id="label-demo-domain" placeholder="ui.acme.dev" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="label-demo-secret">
                        <LockIcon className="size-4 text-muted-foreground" />
                        Access token
                    </Label>
                    <Input
                        id="label-demo-secret"
                        type="password"
                        defaultValue="forge-access"
                    />
                </div>
            </div>
        ),
    },
    {
        name: 'required-and-optional',
        title: 'Required and optional',
        render: () => (
            <div className="grid w-full max-w-xs gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="label-demo-name">
                        Name
                        <span aria-hidden className="text-destructive">
                            *
                        </span>
                    </Label>
                    <Input
                        id="label-demo-name"
                        placeholder="registry-forge"
                        required
                    />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="label-demo-home">
                        Homepage
                        <Badge variant="secondary">Optional</Badge>
                    </Label>
                    <Input
                        id="label-demo-home"
                        type="url"
                        placeholder="https://"
                    />
                </div>
            </div>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled',
        description:
            'Dims after a disabled peer, or inside a group with data-disabled.',
        render: () => (
            <div
                className="group grid w-full max-w-xs gap-2"
                data-disabled="true"
            >
                <Label htmlFor="label-demo-plan">Billing email</Label>
                <Input
                    id="label-demo-plan"
                    defaultValue="billing@acme.dev"
                    disabled
                />
            </div>
        ),
    },
    {
        name: 'with-help',
        title: 'With help',
        description: 'Keep the button outside the label.',
        render: () => (
            <div className="grid w-full max-w-xs gap-1">
                <div className="flex items-center gap-1">
                    <Label htmlFor="label-demo-prefix">Item prefix</Label>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        size="icon-xs"
                                        variant="ghost"
                                        aria-label="About the prefix"
                                    />
                                }
                            >
                                <CircleHelpIcon />
                            </TooltipTrigger>
                            <TooltipContent>
                                Added before each component name.
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
                <Input
                    id="label-demo-prefix"
                    className="font-mono"
                    defaultValue="glass-"
                />
            </div>
        ),
    },
];
