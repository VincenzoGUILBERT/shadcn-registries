import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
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
    FieldSet,
    FieldTitle,
} from '@/registry/base/ui/field';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    label?: string;
    defaultChecked?: boolean;
    disabled?: boolean;
    invalid?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { label, defaultChecked, disabled, invalid } =
        props as PlaygroundProps;

    return (
        <Field
            orientation="horizontal"
            className="w-fit"
            data-disabled={disabled || undefined}
            data-invalid={invalid || undefined}
        >
            <Checkbox
                key={String(defaultChecked)}
                id="checkbox-demo-playground"
                defaultChecked={defaultChecked}
                disabled={disabled}
                aria-invalid={invalid || undefined}
            />
            <FieldLabel htmlFor="checkbox-demo-playground">{label}</FieldLabel>
        </Field>
    );
}

const columns = [
    { id: 'name', label: 'Name' },
    { id: 'version', label: 'Version' },
    { id: 'installs', label: 'Installs' },
    { id: 'updated', label: 'Last updated' },
];

function ColumnPicker() {
    const [visible, setVisible] = useState(['name', 'installs']);

    return (
        <FieldSet className="w-full max-w-xs">
            <FieldLegend variant="label">Visible columns</FieldLegend>
            <FieldGroup className="gap-3">
                {columns.map((column) => (
                    <Field key={column.id} orientation="horizontal">
                        <Checkbox
                            id={`checkbox-demo-column-${column.id}`}
                            checked={visible.includes(column.id)}
                            onCheckedChange={(checked) =>
                                setVisible((current) =>
                                    checked
                                        ? [...current, column.id]
                                        : current.filter(
                                              (id) => id !== column.id,
                                          ),
                                )
                            }
                        />
                        <FieldLabel
                            htmlFor={`checkbox-demo-column-${column.id}`}
                            className="font-normal"
                        >
                            {column.label}
                        </FieldLabel>
                    </Field>
                ))}
            </FieldGroup>
            <FieldDescription>
                {visible.length} of {columns.length} columns shown.
            </FieldDescription>
        </FieldSet>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'with-description',
        title: 'With description',
        render: () => (
            <Field orientation="horizontal" className="max-w-sm">
                <Checkbox id="checkbox-demo-lint" defaultChecked />
                <FieldContent>
                    <FieldLabel htmlFor="checkbox-demo-lint">
                        Block merges on lint errors
                    </FieldLabel>
                    <FieldDescription>
                        Pull requests with raw colours or fixed lengths cannot
                        be merged.
                    </FieldDescription>
                </FieldContent>
            </Field>
        ),
    },
    {
        name: 'states',
        title: 'States',
        description:
            'Set data-disabled or data-invalid on the field so the label follows.',
        render: () => (
            <FieldGroup className="max-w-sm gap-4">
                <Field orientation="horizontal" data-disabled>
                    <Checkbox id="checkbox-demo-off" disabled />
                    <FieldLabel htmlFor="checkbox-demo-off">
                        Beta components, not in your plan
                    </FieldLabel>
                </Field>
                <Field orientation="horizontal" data-disabled>
                    <Checkbox
                        id="checkbox-demo-locked"
                        disabled
                        defaultChecked
                    />
                    <FieldLabel htmlFor="checkbox-demo-locked">
                        Two-factor sign-in, required by your admin
                    </FieldLabel>
                </Field>
                <Field orientation="horizontal" data-invalid>
                    <Checkbox id="checkbox-demo-terms" aria-invalid />
                    <FieldContent>
                        <FieldLabel htmlFor="checkbox-demo-terms">
                            I accept the terms of use
                        </FieldLabel>
                        <FieldError>
                            Accept the terms to create the workspace.
                        </FieldError>
                    </FieldContent>
                </Field>
            </FieldGroup>
        ),
    },
    {
        name: 'group',
        title: 'Group',
        description: 'Controlled: the summary follows the selection.',
        render: () => <ColumnPicker />,
    },
    {
        name: 'choice-cards',
        title: 'Choice cards',
        description:
            'Wrap the field in a FieldLabel to make the whole card clickable.',
        render: () => (
            <FieldGroup className="max-w-sm gap-3">
                <FieldLabel htmlFor="checkbox-demo-dark">
                    <Field orientation="horizontal">
                        <Checkbox id="checkbox-demo-dark" defaultChecked />
                        <FieldContent>
                            <FieldTitle>Dark mode</FieldTitle>
                            <FieldDescription>
                                Ship a dark value for every colour token.
                            </FieldDescription>
                        </FieldContent>
                    </Field>
                </FieldLabel>
                <FieldLabel htmlFor="checkbox-demo-presets">
                    <Field orientation="horizontal">
                        <Checkbox id="checkbox-demo-presets" />
                        <FieldContent>
                            <FieldTitle>Presets</FieldTitle>
                            <FieldDescription>
                                Publish ocean, sunset, forest and mono.
                            </FieldDescription>
                        </FieldContent>
                    </Field>
                </FieldLabel>
            </FieldGroup>
        ),
    },
    {
        name: 'checklist',
        title: 'In a card',
        render: () => (
            <Card size="sm" className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Before you publish</CardTitle>
                    <CardDescription>
                        Confirm what goes out with version 2.4.0.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Field orientation="horizontal">
                        <Checkbox id="checkbox-demo-notes" defaultChecked />
                        <FieldLabel htmlFor="checkbox-demo-notes">
                            Release notes
                        </FieldLabel>
                    </Field>
                    <Field orientation="horizontal">
                        <Checkbox id="checkbox-demo-shots" defaultChecked />
                        <FieldLabel htmlFor="checkbox-demo-shots">
                            Updated screenshots
                        </FieldLabel>
                    </Field>
                    <Field orientation="horizontal">
                        <Checkbox id="checkbox-demo-notify" />
                        <FieldLabel htmlFor="checkbox-demo-notify">
                            Notify subscribers
                        </FieldLabel>
                    </Field>
                </CardContent>
                <CardFooter>
                    <Button size="sm" className="w-full">
                        Publish release
                    </Button>
                </CardFooter>
            </Card>
        ),
    },
];
