import type { CSSProperties } from 'react';

import { useTheme } from '@/hooks/use-theme';
import type { ColorMode } from '@/lib/theme';
import type { Preset } from '@/types/registry';

/** Preset overrides as inline custom properties, scoped to one element. */
function presetStyle(preset: Preset, mode: ColorMode): CSSProperties {
    return Object.fromEntries(
        Object.entries(preset.tokens).map(([name, override]) => [
            `--${name}`,
            override.value ?? override[mode],
        ]),
    ) as CSSProperties;
}

/** Miniature surface painted with a preset, whatever preset is active. */
export function PresetSpecimen({ preset }: { preset: Preset | null }) {
    const { mode } = useTheme();

    return (
        <span
            aria-hidden
            style={preset ? presetStyle(preset, mode) : undefined}
            className="flex h-12 w-full items-center gap-1.5 rounded-lg border border-border bg-background px-2 text-foreground"
        >
            <span className="flex-1 text-sm font-semibold">Aa</span>
            <span className="h-6 w-8 rounded-md bg-primary" />
            <span className="h-6 w-3 rounded-sm bg-secondary" />
            <span className="h-6 w-3 rounded-sm bg-accent" />
            <span className="h-6 w-3 rounded-sm border-2 border-ring" />
        </span>
    );
}
