import type { TokenTier } from '@/types/registry';

export interface TokenIndexEntry {
    name: string;
    registry: string;
    tier: TokenTier;
}

interface TokenFile {
    tokens?: Record<string, unknown>;
}

const files = import.meta.glob<TokenFile>(
    [
        '/resources/js/registry/*/tokens/*.json',
        '/resources/js/registry/*/items/*.json',
    ],
    { import: 'default' },
);

function tierOf(path: string): TokenTier {
    if (path.includes('/items/')) {
        return 'component';
    }

    return path.endsWith('/primitive.json') ? 'primitive' : 'semantic';
}

/** Names of every token of every registry, loaded on demand for the palette. */
export async function loadTokenIndex(): Promise<TokenIndexEntry[]> {
    const entries = await Promise.all(
        Object.entries(files).map(async ([path, load]) => {
            const { tokens = {} } = await load();
            const registry = path.split('/').at(-3) ?? '';

            return Object.keys(tokens).map((name) => ({
                name,
                registry,
                tier: tierOf(path),
            }));
        }),
    );

    return entries.flat();
}
