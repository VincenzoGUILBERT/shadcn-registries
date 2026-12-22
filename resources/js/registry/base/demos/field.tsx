import type { ComponentProps } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import { Checkbox } from '@/registry/base/ui/checkbox';
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FieldTitle,
} from '@/registry/base/ui/field';
import { Input } from '@/registry/base/ui/input';
import { RadioGroup, RadioGroupItem } from '@/registry/base/ui/radio-group';
import { Switch } from '@/registry/base/ui/switch';
import { Textarea } from '@/registry/base/ui/textarea';
import type { DemoExample } from '@/types/registry';

type PlaygroundProps = Pick<ComponentProps<typeof Field>, 'orientation'> & {
    label?: string;
    description?: string;
    disabled?: boolean;
    invalid?: boolean;
};

export default function Demo(props: Record<string, unknown>) {
    const { orientation, label, description, disabled, invalid } =
        props as PlaygroundProps;

    return (
        <FieldGroup className="max-w-lg">
            <Field
                orientation={orientation}
                data-disabled={disabled || undefined}
                data-invalid={invalid || undefined}
            >
                <FieldContent>
                    <FieldLabel htmlFor="field-demo-playground">
                        {label}
                    </FieldLabel>
                    <FieldDescription>{description}</FieldDescription>
                    {invalid && (
                        <FieldError>This name is already taken.</FieldError>
                    )}
                </FieldContent>
                <Input
                    id="field-demo-playground"
                    defaultValue="glass"
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
                />
            </Field>
        </FieldGroup>
    );
}

const targets = [
    {
        value: 'cloud',
        title: 'Cloud',
        description: 'We host the registry and its previews.',
    },
    {
        value: 'self-hosted',
        title: 'Self-hosted',
        description: 'Serve the JSON files from your own domain.',
    },
];

export const examples: DemoExample[] = [
    {
        name: 'responsive',
        title: 'Responsive',
        description:
            'Stacks in a narrow container, splits into two columns in a wide one.',
        render: () => (
            <FieldGroup className="max-w-2xl">
                <Field orientation="responsive">
                    <FieldContent>
                        <FieldLabel htmlFor="field-demo-title">
                            Title
                        </FieldLabel>
                        <FieldDescription>
                            Shown at the top of the catalogue.
                        </FieldDescription>
                    </FieldContent>
                    <Input id="field-demo-title" defaultValue="Liquid glass" />
                </Field>
                <FieldSeparator />
                <Field orientation="responsive">
                    <FieldContent>
                        <FieldLabel htmlFor="field-demo-about">
                            About
                        </FieldLabel>
                        <FieldDescription>
                            One sentence, no marketing.
                        </FieldDescription>
                    </FieldContent>
                    <Textarea
                        id="field-demo-about"
                        defaultValue="Translucent surfaces built on the base registry."
                    />
                </Field>
            </FieldGroup>
        ),
    },
    {
        name: 'errors',
        title: 'Errors',
        description: 'Pass several messages through errors to list them.',
        render: () => (
            <FieldGroup className="max-w-sm">
                <Field data-invalid>
                    <FieldLabel htmlFor="field-demo-email">Email</FieldLabel>
                    <Input
                        id="field-demo-email"
                        type="email"
                        defaultValue="ada@example"
                        aria-invalid
                    />
                    <FieldError>Add a domain, such as example.com.</FieldError>
                </Field>
                <Field data-invalid>
                    <FieldLabel htmlFor="field-demo-password">
                        New password
                    </FieldLabel>
                    <Input
                        id="field-demo-password"
                        type="password"
                        defaultValue="forge"
                        aria-invalid
                    />
                    <FieldError
                        errors={[
                            { message: 'Use at least 12 characters.' },
                            { message: 'Include a number.' },
                        ]}
                    />
                </Field>
            </FieldGroup>
        ),
    },
    {
        name: 'fieldset',
        title: 'Fieldset',
        description: 'Groups related fields under a legend.',
        render: () => (
            <FieldSet className="w-full max-w-sm">
                <FieldLegend>Billing address</FieldLegend>
                <FieldDescription>Printed on your invoices.</FieldDescription>
                <FieldGroup className="gap-5">
                    <Field>
                        <FieldLabel htmlFor="field-demo-street">
                            Street
                        </FieldLabel>
                        <Input
                            id="field-demo-street"
                            defaultValue="12 rue des Martyrs"
                        />
                    </Field>
                    <div className="grid grid-cols-2 gap-4">
                        <Field>
                            <FieldLabel htmlFor="field-demo-postcode">
                                Postcode
                            </FieldLabel>
                            <Input
                                id="field-demo-postcode"
                                defaultValue="75009"
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="field-demo-city">
                                City
                            </FieldLabel>
                            <Input id="field-demo-city" defaultValue="Paris" />
                        </Field>
                    </div>
                </FieldGroup>
            </FieldSet>
        ),
    },
    {
        name: 'choice-cards',
        title: 'Choice cards',
        description: 'A FieldLabel around a Field becomes a selectable card.',
        render: () => (
            <FieldSet className="w-full max-w-sm">
                <FieldLegend variant="label">Hosting</FieldLegend>
                <RadioGroup aria-label="Hosting" defaultValue="cloud">
                    {targets.map((target) => (
                        <FieldLabel
                            key={target.value}
                            htmlFor={`field-demo-${target.value}`}
                        >
                            <Field orientation="horizontal">
                                <FieldContent>
                                    <FieldTitle>{target.title}</FieldTitle>
                                    <FieldDescription>
                                        {target.description}
                                    </FieldDescription>
                                </FieldContent>
                                <RadioGroupItem
                                    id={`field-demo-${target.value}`}
                                    value={target.value}
                                />
                            </Field>
                        </FieldLabel>
                    ))}
                </RadioGroup>
            </FieldSet>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled',
        render: () => (
            <FieldGroup className="max-w-sm gap-5">
                <Field data-disabled>
                    <FieldLabel htmlFor="field-demo-namespace">
                        Namespace
                    </FieldLabel>
                    <Input
                        id="field-demo-namespace"
                        className="font-mono"
                        defaultValue="@base"
                        disabled
                    />
                    <FieldDescription>
                        Cannot change after the first install.
                    </FieldDescription>
                </Field>
                <Field orientation="horizontal" data-disabled>
                    <FieldLabel htmlFor="field-demo-lint">
                        Block releases on lint errors
                    </FieldLabel>
                    <Switch id="field-demo-lint" disabled defaultChecked />
                </Field>
            </FieldGroup>
        ),
    },
    {
        name: 'sign-up',
        title: 'Sign-up form',
        render: () => (
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Create your workspace</CardTitle>
                    <CardDescription>Free for one registry.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={(event) => event.preventDefault()}>
                        <FieldGroup className="gap-5">
                            <Button type="button" variant="outline">
                                Continue with SSO
                            </Button>
                            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                                or
                            </FieldSeparator>
                            <Field>
                                <FieldLabel htmlFor="field-demo-work-email">
                                    Work email
                                </FieldLabel>
                                <Input
                                    id="field-demo-work-email"
                                    type="email"
                                    placeholder="ada@example.com"
                                    required
                                />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="field-demo-workspace">
                                    Workspace
                                </FieldLabel>
                                <Input
                                    id="field-demo-workspace"
                                    placeholder="Acme design"
                                    required
                                />
                            </Field>
                            <Field orientation="horizontal">
                                <Checkbox id="field-demo-updates" />
                                <FieldLabel
                                    htmlFor="field-demo-updates"
                                    className="font-normal"
                                >
                                    Email me about new components
                                </FieldLabel>
                            </Field>
                            <Button type="submit">Create workspace</Button>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        ),
    },
];
