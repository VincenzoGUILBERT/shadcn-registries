import { RotateCcwIcon, SlidersHorizontalIcon } from 'lucide-react';
import { useId } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/registry/base/ui/select';
import { Switch } from '@/registry/base/ui/switch';
import type { Control } from '@/types/registry';

export type ControlValue = string | number | boolean;
export type ControlValues = Record<string, ControlValue>;

export function defaultValues(controls: Control[]): ControlValues {
    return Object.fromEntries(
        controls.map((control) => [control.prop, control.default]),
    );
}

const fieldClass = 'h-7 px-2 text-xs shadow-none md:text-xs';

function ControlField({
    id,
    control,
    value,
    onChange,
}: {
    id: string;
    control: Control;
    value: ControlValue;
    onChange: (value: ControlValue) => void;
}) {
    switch (control.type) {
        case 'boolean':
            return (
                <Switch
                    id={id}
                    size="sm"
                    className="justify-self-end"
                    checked={value === true}
                    onCheckedChange={(checked) => onChange(checked)}
                />
            );
        case 'select':
            return (
                <Select
                    value={String(value)}
                    onValueChange={(next: string | null) =>
                        onChange(next ?? control.default)
                    }
                >
                    <SelectTrigger
                        id={id}
                        size="sm"
                        className="w-full text-xs shadow-none data-[size=sm]:h-7"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                        {control.options.map((option) => (
                            <SelectItem
                                key={option}
                                value={option}
                                className="text-xs"
                            >
                                {option}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            );
        case 'number':
            return (
                <Input
                    id={id}
                    type="number"
                    className={`${fieldClass} tabular-nums`}
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={Number(value)}
                    onChange={(event) => {
                        const next = event.target.valueAsNumber;

                        if (!Number.isNaN(next)) {
                            onChange(next);
                        }
                    }}
                />
            );
        case 'text':
            return (
                <Input
                    id={id}
                    className={fieldClass}
                    value={String(value)}
                    onChange={(event) => onChange(event.target.value)}
                />
            );
    }
}

interface PropsPanelProps {
    controls: Control[];
    values: ControlValues;
    onChange: (values: ControlValues) => void;
}

export function PropsPanel({ controls, values, onChange }: PropsPanelProps) {
    const id = useId();
    const defaults = defaultValues(controls);

    if (controls.length === 0) {
        return (
            <EmptyState
                icon={SlidersHorizontalIcon}
                title="No controls"
                description="Declare controls in the item's JSON to drive the playground from here."
            />
        );
    }

    return (
        <div className="h-full scrollbar-thin overflow-y-auto">
            <div className="grid gap-1.5 p-3">
                {controls.map((control) => {
                    const fieldId = `${id}-${control.prop}`;
                    const value = values[control.prop] ?? control.default;

                    return (
                        <div
                            key={control.prop}
                            className="grid min-h-7 grid-cols-2 items-center gap-2"
                        >
                            <label
                                htmlFor={fieldId}
                                className="flex min-w-0 items-center gap-1.5 text-xs"
                            >
                                <span
                                    className="truncate font-mono"
                                    title={control.prop}
                                >
                                    {control.label ?? control.prop}
                                </span>
                                {value !== control.default && (
                                    <span
                                        role="img"
                                        aria-label="Changed"
                                        title="Changed from default"
                                        className="size-1 shrink-0 rounded-full bg-foreground"
                                    />
                                )}
                            </label>
                            <ControlField
                                id={fieldId}
                                control={control}
                                value={value}
                                onChange={(next) =>
                                    onChange({
                                        ...values,
                                        [control.prop]: next,
                                    })
                                }
                            />
                        </div>
                    );
                })}
                <Button
                    variant="outline"
                    size="xs"
                    className="mt-2 w-fit"
                    disabled={controls.every(
                        ({ prop }) =>
                            (values[prop] ?? defaults[prop]) === defaults[prop],
                    )}
                    onClick={() => onChange(defaults)}
                >
                    <RotateCcwIcon data-icon="inline-start" />
                    Reset
                </Button>
            </div>
        </div>
    );
}
