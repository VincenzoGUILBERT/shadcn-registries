import { useState } from 'react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldTitle,
} from '@/registry/base/ui/field';
import { Input } from '@/registry/base/ui/input';
import { Separator } from '@/registry/base/ui/separator';
import { Switch } from '@/registry/base/ui/switch';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    size?: 'sm' | 'default';
    label?: string;
    defaultChecked?: boolean;
    disabled?: boolean;
    invalid?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { size, label, defaultChecked, disabled, invalid } =
        props as PlaygroundProps;

    return (
        <Field
            orientation="horizontal"
            className="w-fit"
            data-disabled={disabled || undefined}
            data-invalid={invalid || undefined}
        >
            <Switch
                key={String(defaultChecked)}
                id="switch-demo-playground"
                size={size}
                defaultChecked={defaultChecked}
                disabled={disabled}
                aria-invalid={invalid || undefined}
            />
            <FieldLabel htmlFor="switch-demo-playground">{label}</FieldLabel>
        </Field>
    );
}

function CustomDomain() {
    const [enabled, setEnabled] = useState(true);

    return (
        <FieldGroup className="max-w-sm gap-4">
            <Field orientation="horizontal">
                <FieldContent>
                    <FieldLabel htmlFor="switch-demo-domain">
                        Custom domain
                    </FieldLabel>
                    <FieldDescription>
                        Serve the registry from your own address.
                    </FieldDescription>
                </FieldContent>
                <Switch
                    id="switch-demo-domain"
                    checked={enabled}
                    onCheckedChange={setEnabled}
                />
            </Field>
            <Input
                aria-label="Domain"
                defaultValue="ui.acme.dev"
                className="font-mono"
                disabled={!enabled}
            />
        </FieldGroup>
    );
}

const notifications = [
    {
        id: 'releases',
        title: 'New releases',
        description: 'When a registry you follow publishes a version.',
        on: true,
    },
    {
        id: 'lint',
        title: 'Lint regressions',
        description: 'When a component stops passing the token linter.',
        on: true,
    },
    {
        id: 'digest',
        title: 'Weekly digest',
        description: 'Installs and top components, every Monday.',
        on: false,
    },
];

export const examples: DemoExample[] = [
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex flex-wrap items-center gap-6">
                <Switch size="sm" aria-label="Small" defaultChecked />
                <Switch aria-label="Default" defaultChecked />
            </div>
        ),
    },
    {
        name: 'states',
        title: 'States',
        render: () => (
            <FieldGroup className="max-w-xs gap-4">
                <Field orientation="horizontal" data-disabled>
                    <Switch id="switch-demo-sso" disabled />
                    <FieldLabel htmlFor="switch-demo-sso">
                        Single sign-on, Studio plan only
                    </FieldLabel>
                </Field>
                <Field orientation="horizontal" data-disabled>
                    <Switch id="switch-demo-https" disabled defaultChecked />
                    <FieldLabel htmlFor="switch-demo-https">
                        Force HTTPS
                    </FieldLabel>
                </Field>
                <Field orientation="horizontal" data-invalid>
                    <Switch id="switch-demo-policy" aria-invalid />
                    <FieldContent>
                        <FieldLabel htmlFor="switch-demo-policy">
                            Data processing agreement
                        </FieldLabel>
                        <FieldError>
                            Turn this on to store files in the EU.
                        </FieldError>
                    </FieldContent>
                </Field>
            </FieldGroup>
        ),
    },
    {
        name: 'reveals-field',
        title: 'Controls another field',
        description: 'Controlled: turning it off disables the domain input.',
        render: () => <CustomDomain />,
    },
    {
        name: 'choice-card',
        title: 'Choice card',
        render: () => (
            <FieldLabel htmlFor="switch-demo-share" className="max-w-sm">
                <Field orientation="horizontal">
                    <FieldContent>
                        <FieldTitle>Share across devices</FieldTitle>
                        <FieldDescription>
                            Open drafts on any computer where you are signed in.
                        </FieldDescription>
                    </FieldContent>
                    <Switch id="switch-demo-share" defaultChecked />
                </Field>
            </FieldLabel>
        ),
    },
    {
        name: 'settings',
        title: 'Settings list',
        render: () => (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Email notifications</CardTitle>
                    <CardDescription>Sent to ada@example.com.</CardDescription>
                </CardHeader>
                <CardContent className="gap-4">
                    {notifications.map((notification, index) => (
                        <div key={notification.id} className="grid gap-4">
                            {index > 0 && <Separator />}
                            <Field orientation="horizontal">
                                <FieldContent>
                                    <FieldLabel
                                        htmlFor={`switch-demo-${notification.id}`}
                                    >
                                        {notification.title}
                                    </FieldLabel>
                                    <FieldDescription>
                                        {notification.description}
                                    </FieldDescription>
                                </FieldContent>
                                <Switch
                                    id={`switch-demo-${notification.id}`}
                                    defaultChecked={notification.on}
                                />
                            </Field>
                        </div>
                    ))}
                </CardContent>
            </Card>
        ),
    },
];
