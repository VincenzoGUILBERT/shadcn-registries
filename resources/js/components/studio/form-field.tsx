import { useId } from 'react';
import type { ReactNode } from 'react';

import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '@/registry/base/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/registry/base/ui/select';

interface FormFieldProps {
    label: string;
    description?: ReactNode;
    error?: string;
    className?: string;
    /** Receives the attributes tying the control to its label and messages. */
    children: (control: {
        id: string;
        'aria-invalid': boolean;
        'aria-describedby': string;
    }) => ReactNode;
}

/** Field sized for the dense panels of the tool. */
export function FormField({
    label,
    description,
    error,
    className,
    children,
}: FormFieldProps) {
    const id = useId();
    const messageId = `${id}-message`;

    return (
        <Field data-invalid={!!error} className={`gap-1.5 ${className ?? ''}`}>
            <FieldLabel htmlFor={id} className="text-xs">
                {label}
            </FieldLabel>
            {children({
                id,
                'aria-invalid': !!error,
                'aria-describedby': messageId,
            })}
            <div id={messageId} className="empty:hidden">
                {error ? (
                    <FieldError className="text-xs">{error}</FieldError>
                ) : (
                    description && (
                        <FieldDescription className="text-xs">
                            {description}
                        </FieldDescription>
                    )
                )}
            </div>
        </Field>
    );
}

export const inputClass = 'h-8 px-2 text-xs shadow-none md:text-xs';

export interface Option {
    value: string;
    label: string;
    description?: string;
}

interface OptionSelectProps {
    id?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
    value: string;
    options: Option[];
    onValueChange: (value: string) => void;
}

export function OptionSelect({
    value,
    options,
    onValueChange,
    ...trigger
}: OptionSelectProps) {
    return (
        <Select
            value={value}
            onValueChange={(next: string | null) => onValueChange(next ?? '')}
        >
            <SelectTrigger
                size="sm"
                className="w-full text-xs shadow-none"
                {...trigger}
            >
                <SelectValue>
                    {(current: string) =>
                        options.find((option) => option.value === current)
                            ?.label
                    }
                </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
                {options.map(({ value, label, description }) => (
                    <SelectItem key={value} value={value} className="text-xs">
                        <span className="grid">
                            {label}
                            {description && (
                                <span className="text-muted-foreground">
                                    {description}
                                </span>
                            )}
                        </span>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
