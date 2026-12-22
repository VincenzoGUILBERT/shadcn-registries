import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/registry/base/ui/select';

interface FilterSelectProps {
    label: string;
    /** Text of the entry that lifts the filter. */
    allLabel: string;
    value: string | null;
    options: string[];
    onValueChange: (value: string | null) => void;
}

const ALL = '__all__';

export function FilterSelect({
    label,
    allLabel,
    value,
    options,
    onValueChange,
}: FilterSelectProps) {
    return (
        <Select
            value={value ?? ALL}
            onValueChange={(next: string | null) =>
                onValueChange(next === ALL ? null : next)
            }
        >
            <SelectTrigger
                size="sm"
                aria-label={label}
                className="text-xs shadow-none data-[size=sm]:h-7"
            >
                <SelectValue>
                    {(current: string) =>
                        current === ALL ? allLabel : current
                    }
                </SelectValue>
            </SelectTrigger>
            <SelectContent align="end" alignItemWithTrigger={false}>
                <SelectItem value={ALL} className="text-xs">
                    {allLabel}
                </SelectItem>
                {options.map((option) => (
                    <SelectItem key={option} value={option} className="text-xs">
                        {option}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
