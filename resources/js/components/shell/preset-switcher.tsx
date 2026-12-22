import { usePage } from '@inertiajs/react';
import { PaletteIcon } from 'lucide-react';

import { useTheme } from '@/hooks/use-theme';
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
    const { nav } = usePage().props;
    const { preset } = useTheme();
    const active = nav
        .flatMap((registry) => registry.presets)
        .find(({ name }) => name === preset);
    const registries = nav.filter((registry) => registry.presets.length > 0);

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
                    {registries.map(
                        ({ name: registry, namespace, presets }) => (
                            <DropdownMenuGroup key={registry}>
                                <DropdownMenuLabel className="font-mono font-normal">
                                    {namespace}
                                </DropdownMenuLabel>
                                {presets.map(({ name, title }) => (
                                    <DropdownMenuRadioItem
                                        key={name}
                                        value={name}
                                        className="text-xs"
                                    >
                                        {title}
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuGroup>
                        ),
                    )}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
