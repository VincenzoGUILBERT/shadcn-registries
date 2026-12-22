import type { ComponentProps } from 'react';

import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldLegend,
    FieldSet,
    FieldTitle,
} from '@/registry/base/ui/field';
import { RadioGroup, RadioGroupItem } from '@/registry/base/ui/radio-group';
import type { DemoExample } from '@/types/registry';

const densities = [
    { value: 'comfortable', label: 'Comfortable' },
    { value: 'default', label: 'Default' },
    { value: 'compact', label: 'Compact' },
];

type PlaygroundProps = Pick<
    ComponentProps<typeof RadioGroup>,
    'defaultValue' | 'disabled'
> & { orientation?: 'horizontal' | 'vertical'; invalid?: boolean };

export default function Demo(props: Record<string, unknown>) {
    const { defaultValue, orientation, disabled, invalid } =
        props as PlaygroundProps;

    return (
        <RadioGroup
            key={String(defaultValue)}
            aria-label="Density"
            defaultValue={defaultValue}
            disabled={disabled}
            className={
                orientation === 'horizontal'
                    ? 'flex w-fit flex-wrap gap-6'
                    : 'w-fit'
            }
        >
            {densities.map((density) => (
                <Field
                    key={density.value}
                    orientation="horizontal"
                    className="w-fit"
                    data-disabled={disabled || undefined}
                    data-invalid={invalid || undefined}
                >
                    <RadioGroupItem
                        id={`radio-group-demo-${density.value}`}
                        value={density.value}
                        aria-invalid={invalid || undefined}
                    />
                    <FieldLabel htmlFor={`radio-group-demo-${density.value}`}>
                        {density.label}
                    </FieldLabel>
                </Field>
            ))}
        </RadioGroup>
    );
}

const plans = [
    {
        value: 'solo',
        title: 'Solo',
        description: 'One registry, public installs.',
        price: 'Free',
    },
    {
        value: 'team',
        title: 'Team',
        description: 'Unlimited registries and presets.',
        price: '$12',
    },
    {
        value: 'studio',
        title: 'Studio',
        description: 'Private namespaces and audit log.',
        price: '$40',
    },
];

export const examples: DemoExample[] = [
    {
        name: 'with-descriptions',
        title: 'With descriptions',
        render: () => (
            <FieldSet className="w-full max-w-sm">
                <FieldLegend variant="label">Registry visibility</FieldLegend>
                <RadioGroup defaultValue="workspace">
                    <Field orientation="horizontal">
                        <RadioGroupItem
                            id="radio-group-demo-public"
                            value="public"
                        />
                        <FieldContent>
                            <FieldLabel htmlFor="radio-group-demo-public">
                                Public
                            </FieldLabel>
                            <FieldDescription>
                                Anyone with the URL can install components.
                            </FieldDescription>
                        </FieldContent>
                    </Field>
                    <Field orientation="horizontal">
                        <RadioGroupItem
                            id="radio-group-demo-workspace"
                            value="workspace"
                        />
                        <FieldContent>
                            <FieldLabel htmlFor="radio-group-demo-workspace">
                                Workspace
                            </FieldLabel>
                            <FieldDescription>
                                Members sign in with their access token.
                            </FieldDescription>
                        </FieldContent>
                    </Field>
                </RadioGroup>
            </FieldSet>
        ),
    },
    {
        name: 'inline',
        title: 'Inline',
        description: 'Short options fit on a single row.',
        render: () => (
            <RadioGroup
                aria-label="Billing period"
                defaultValue="yearly"
                className="flex w-fit gap-6"
            >
                {['Monthly', 'Yearly'].map((period) => (
                    <Field
                        key={period}
                        orientation="horizontal"
                        className="w-fit"
                    >
                        <RadioGroupItem
                            id={`radio-group-demo-${period}`}
                            value={period.toLowerCase()}
                        />
                        <FieldLabel htmlFor={`radio-group-demo-${period}`}>
                            {period}
                        </FieldLabel>
                    </Field>
                ))}
            </RadioGroup>
        ),
    },
    {
        name: 'invalid',
        title: 'Invalid',
        render: () => (
            <FieldSet className="w-full max-w-sm">
                <FieldLegend variant="label">Release type</FieldLegend>
                <RadioGroup aria-label="Release type">
                    {['Patch', 'Minor', 'Major'].map((release) => (
                        <Field
                            key={release}
                            orientation="horizontal"
                            data-invalid
                        >
                            <RadioGroupItem
                                id={`radio-group-demo-${release}`}
                                value={release}
                                aria-invalid
                            />
                            <FieldLabel htmlFor={`radio-group-demo-${release}`}>
                                {release}
                            </FieldLabel>
                        </Field>
                    ))}
                </RadioGroup>
                <FieldError>Choose how to bump the version.</FieldError>
            </FieldSet>
        ),
    },
    {
        name: 'disabled-option',
        title: 'Disabled option',
        render: () => (
            <RadioGroup
                aria-label="Region"
                defaultValue="paris"
                className="w-fit"
            >
                <Field orientation="horizontal">
                    <RadioGroupItem id="radio-group-demo-paris" value="paris" />
                    <FieldLabel htmlFor="radio-group-demo-paris">
                        Paris
                    </FieldLabel>
                </Field>
                <Field orientation="horizontal" data-disabled>
                    <RadioGroupItem
                        id="radio-group-demo-tokyo"
                        value="tokyo"
                        disabled
                    />
                    <FieldLabel htmlFor="radio-group-demo-tokyo">
                        Tokyo, available in spring
                    </FieldLabel>
                </Field>
            </RadioGroup>
        ),
    },
    {
        name: 'plan-picker',
        title: 'Plan picker',
        description: 'Choice cards: the whole card selects the option.',
        render: () => (
            <RadioGroup
                aria-label="Plan"
                defaultValue="team"
                className="max-w-sm"
            >
                {plans.map((plan) => (
                    <FieldLabel
                        key={plan.value}
                        htmlFor={`radio-group-demo-${plan.value}`}
                    >
                        <Field orientation="horizontal">
                            <RadioGroupItem
                                id={`radio-group-demo-${plan.value}`}
                                value={plan.value}
                            />
                            <FieldContent>
                                <FieldTitle>{plan.title}</FieldTitle>
                                <FieldDescription>
                                    {plan.description}
                                </FieldDescription>
                            </FieldContent>
                            <span className="text-sm font-medium tabular-nums">
                                {plan.price}
                            </span>
                        </Field>
                    </FieldLabel>
                ))}
            </RadioGroup>
        ),
    },
];
