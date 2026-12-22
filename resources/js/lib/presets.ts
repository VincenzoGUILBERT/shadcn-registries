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

/**
 * The active preset as seen from a registry. A registry may complete a preset
 * it inherits by shipping one of the same name.
 */
export function activePreset(
    presets: Preset[],
    active: string | null,
): Preset | null {
    const matching = presets.filter(({ name }) => name === active);
    const last = matching.at(-1);

    return last
        ? {
              ...last,
              tokens: Object.assign(
                  {},
                  ...matching.map(({ tokens }) => tokens),
              ) as Preset['tokens'],
          }
        : null;
}

/** Every registry declares its own names, so one table serves them all. */
const semanticTokens = Object.assign(
    {},
    ...Object.values(semanticFiles).map(({ tokens }) => tokens),
) as TokenFile['tokens'];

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
 * Specimen tokens under a preset, as custom properties. The default values
 * fill the gaps, so that the preset active on the page never leaks in.
 */
export function specimenVariables(
    preset: Preset | null,
    mode: ColorMode,
): Record<string, string> {
    return Object.fromEntries(
        SPECIMEN_TOKENS.flatMap((name) => {
            const token = preset?.tokens[name] ?? semanticTokens[name];
            const css = token?.value ?? token?.[mode];

            return css === undefined ? [] : [[`--${name}`, css]];
        }),
    );
}
