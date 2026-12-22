import { PaletteIcon } from 'lucide-react';

import { useTheme } from '@/hooks/use-theme';
import { presetOptions } from '@/lib/presets';
import { setPreset } from '@/lib/theme';
import { Button } from '@/registry/base/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/registry/base/ui/dropdown-menu';

const DEFAULT_PRESET = 'default';

export function PresetSwitcher() {
    const { preset } = useTheme();
    const active = presetOptions.find((option) => option.name === preset);
    const groups = Object.entries(
        Object.groupBy(presetOptions, (option) => option.registry),
    );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="xs"
                        aria-label={`Theme preset: ${active?.title ?? 'Default'}`}
                    />
                }
            >
                <PaletteIcon data-icon="inline-start" />
                {active?.title ?? 'Default'}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuRadioGroup
                    value={active?.name ?? DEFAULT_PRESET}
                    onValueChange={(value: string) =>
                        setPreset(value === DEFAULT_PRESET ? null : value)
                    }
                >
                    <DropdownMenuRadioItem
                        value={DEFAULT_PRESET}
                        className="text-xs"
                    >
                        Default
                    </DropdownMenuRadioItem>
                    {groups.map(([registry, options = []]) => (
                        <DropdownMenuGroup key={registry}>
                            <DropdownMenuLabel className="font-mono font-normal">
                                @{registry}
                            </DropdownMenuLabel>
                            {options.map(({ name, title }) => (
                                <DropdownMenuRadioItem
                                    key={name}
                                    value={name}
                                    className="text-xs"
                                >
                                    {title}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuGroup>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
