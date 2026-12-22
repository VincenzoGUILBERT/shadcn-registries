import type { ColorMode } from '@/lib/theme';
import type { Preset } from '@/types/registry';

interface PresetFile {
    name: string;
    title: string;
    description?: string;
}

export interface PresetOption extends PresetFile {
    registry: string;
}

/**
 * Every preset shipped by any registry. Read from the source files because the
 * switcher lives in the shell, where only the navigation is shared.
 */
const files = import.meta.glob<PresetFile>(
    '/resources/js/registry/*/themes/*.json',
    { eager: true, import: 'default' },
);

export const presetOptions: PresetOption[] = Object.entries(files).map(
    ([path, { name, title, description }]) => ({
        name,
        title,
        description,
        registry: path.split('/').at(-3) ?? '',
    }),
);

interface TokenFile {
    tokens: Record<string, PresetOverride>;
}

type PresetOverride = Preset['tokens'][string];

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
