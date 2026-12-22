import type { ColorMode } from '@/lib/theme';
import type { Preset } from '@/types/registry';

interface TokenFile {
    tokens: Record<string, PresetOverride>;
}

type PresetOverride = Preset['tokens'][string];

/** The overview only receives presets, not the values they override. */
const semanticFiles = import.meta.glob<TokenFile>(
    '/resources/js/registry/*/tokens/semantic.json',
    { eager: true, import: 'default' },
);

/** Tokens the preset miniatures are painted with. */
const SPECIMEN_TOKENS = [
    'background',
    'foreground',
    'border',
    'primary',
    'secondary',
    'accent',
    'ring',
    'radius',
];

/**
 * Specimen tokens under a preset, as custom properties. The registry's own
 * values fill the gaps, so that the preset active on the page never leaks in.
 */
export function specimenVariables(
    registry: string,
    preset: Preset | null,
    mode: ColorMode,
): Record<string, string> {
    const defaults =
        semanticFiles[`/resources/js/registry/${registry}/tokens/semantic.json`]
            ?.tokens ?? {};

    return Object.fromEntries(
        SPECIMEN_TOKENS.flatMap((name) => {
            const token = preset?.tokens[name] ?? defaults[name];
            const css = token?.value ?? token?.[mode];

            return css === undefined ? [] : [[`--${name}`, css]];
        }),
    );
}
