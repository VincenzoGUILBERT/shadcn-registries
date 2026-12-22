import { SearchIcon, XIcon } from 'lucide-react';
import type { KeyboardEvent, RefObject } from 'react';

import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/registry/base/ui/input-group';

interface FilterInputProps {
    value: string;
    onValueChange: (value: string) => void;
    label: string;
    placeholder?: string;
    className?: string;
    inputRef?: RefObject<HTMLInputElement | null>;
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export function FilterInput({
    value,
    onValueChange,
    label,
    placeholder = label,
    className,
    inputRef,
    onKeyDown,
}: FilterInputProps) {
    return (
        <InputGroup className={`h-7 shadow-none ${className ?? ''}`}>
            <InputGroupAddon>
                <SearchIcon className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
                ref={inputRef}
                className="h-full text-xs md:text-xs"
                value={value}
                aria-label={label}
                placeholder={placeholder}
                spellCheck={false}
                autoComplete="off"
                onChange={(event) => onValueChange(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Escape' && value) {
                        event.preventDefault();
                        onValueChange('');
                    }

                    onKeyDown?.(event);
                }}
            />
            {value && (
                <InputGroupAddon align="inline-end">
                    <InputGroupButton
                        size="icon-xs"
                        aria-label="Clear filter"
                        onClick={() => onValueChange('')}
                    >
                        <XIcon />
                    </InputGroupButton>
                </InputGroupAddon>
            )}
        </InputGroup>
    );
}
