import type { TokenEdits } from '@/lib/token-edits';
import type { ColorMode } from '@/lib/theme';
import type { Preset, Token, TokenTier, TokenType } from '@/types/registry';

export type TokenValues = Pick<Token, 'value' | 'light' | 'dark'>;
export type TokenSlot = keyof TokenValues;

export const tiers: { tier: TokenTier; title: string; hint: string }[] = [
    {
        tier: 'primitive',
        title: 'Primitive',
        hint: 'Raw scales. The only place literals live.',
    },
    {
        tier: 'semantic',
        title: 'Semantic',
        hint: 'Intent. What components and themes speak in.',
    },
    {
        tier: 'component',
        title: 'Component',
        hint: 'Decisions owned by a single component.',
    },
];

export function tokenValues(token: Token): TokenValues {
    return { value: token.value, light: token.light, dark: token.dark };
}

export function sameValues(a: TokenValues, b: TokenValues): boolean {
    return a.value === b.value && a.light === b.light && a.dark === b.dark;
}

export function valueFor(values: TokenValues, mode: ColorMode): string {
    return values.value ?? values[mode] ?? '';
}

/** Primitives and Tailwind theme variables hold one value for both modes. */
export function canDependOnMode(token: Token): boolean {
    return token.tier !== 'primitive' && token.theme !== `--${token.name}`;
}

const REFERENCE = /var\(\s*--([\w-]+)/g;

export function referencesIn(css: string): string[] {
    return [...new Set([...css.matchAll(REFERENCE)].map((match) => match[1]))];
}

/** The referenced name when a value is exactly one `var(--x)`, else null. */
export function soleReference(css: string): string | null {
    return /^var\(\s*--([\w-]+)\s*\)$/.exec(css.trim())?.[1] ?? null;
}

const INNERMOST_VAR = /var\(\s*--([\w-]+)\s*(?:,([^()]*))?\)/g;
const MAX_DEPTH = 12;

export interface ChainNode {
    name: string;
    /** Null when the reference points outside the known tokens. */
    token: Token | null;
    css: string;
    children: ChainNode[];
}

export interface TokenResolver {
    get: (name: string) => Token | undefined;
    /** Values as written, with the active preset and pending edits applied. */
    values: (token: Token) => TokenValues;
    /** Registry values with pending edits, ignoring the preset. */
    editable: (token: Token) => TokenValues;
    /** Whether the active preset overrides the token. */
    presetValues: (name: string) => TokenValues | null;
    /** Replaces every `var()` by the value it ends up with in `mode`. */
    resolve: (css: string, mode: ColorMode) => string;
    chain: (token: Token, mode: ColorMode) => ChainNode;
}

export function createTokenResolver(
    tokens: Token[],
    edits: TokenEdits,
    preset: Preset | null,
): TokenResolver {
    const byName = new Map(tokens.map((token) => [token.name, token]));

    const presetValues = (name: string): TokenValues | null => {
        const override = preset?.tokens[name];

        return override
            ? {
                  value: override.value ?? null,
                  light: override.light ?? null,
                  dark: override.dark ?? null,
              }
            : null;
    };

    const editable = (token: Token): TokenValues =>
        edits[token.name]?.next ?? tokenValues(token);

    // An edit only hides the preset in the modes it actually changes.
    const values = (token: Token): TokenValues => {
        const original = tokenValues(token);
        const base = presetValues(token.name) ?? original;
        const next = edits[token.name]?.next;

        if (!next) {
            return base;
        }

        if (next.value !== null) {
            return next;
        }

        const pick = (mode: ColorMode) =>
            valueFor(next, mode) === valueFor(original, mode)
                ? valueFor(base, mode)
                : valueFor(next, mode);

        return { value: null, light: pick('light'), dark: pick('dark') };
    };

    const resolve = (css: string, mode: ColorMode): string => {
        let current = css;

        for (let depth = 0; depth < MAX_DEPTH; depth++) {
            const next = current.replace(
                INNERMOST_VAR,
                (match, name: string, fallback?: string) => {
                    const token = byName.get(name);

                    return token
                        ? valueFor(values(token), mode)
                        : (fallback ?? match);
                },
            );

            if (next === current) {
                break;
            }

            current = next;
        }

        return current;
    };

    const buildChain = (
        name: string,
        mode: ColorMode,
        seen: string[],
    ): ChainNode => {
        const token = byName.get(name) ?? null;
        const css = token ? valueFor(values(token), mode) : '';

        return {
            name,
            token,
            css,
            children: referencesIn(css)
                .filter((reference) => !seen.includes(reference))
                .map((reference) =>
                    buildChain(reference, mode, [...seen, name]),
                ),
        };
    };

    return {
        get: (name) => byName.get(name),
        values,
        editable,
        presetValues,
        resolve,
        chain: (token, mode) => buildChain(token.name, mode, [token.name]),
    };
}

/** CSS property used to check that a value parses, null when anything goes. */
const probeProperty: Record<TokenType, string | null> = {
    color: 'color',
    dimension: 'margin',
    radius: 'border-radius',
    shadow: 'box-shadow',
    duration: 'transition-duration',
    easing: 'transition-timing-function',
    'z-index': 'z-index',
    'font-family': 'font-family',
    'font-weight': 'font-weight',
    'font-size': 'font-size',
    'line-height': 'line-height',
    opacity: 'opacity',
    blur: 'width',
    number: null,
    other: null,
};

export function isValidValue(type: TokenType, resolvedCss: string): boolean {
    if (resolvedCss.trim() === '') {
        return false;
    }

    const property = probeProperty[type];

    return property === null || CSS.supports(property, resolvedCss);
}

/** Tiers a token of the given tier may reference. */
export function referenceableTiers(tier: TokenTier): TokenTier[] {
    switch (tier) {
        case 'primitive':
            return ['primitive'];
        case 'semantic':
            return ['primitive', 'semantic'];
        case 'component':
            return ['semantic', 'component'];
    }
}

export const countLabel = (prefix: string, count: number, noun: string) =>
    `${prefix} ${count} ${noun}${count === 1 ? '' : 's'}`;
