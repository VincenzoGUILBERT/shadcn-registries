import type { RegistryNamespace } from '@/types/registry';

export const urls = {
    home: () => '/',
    registry: (registry: string) => `/registries/${registry}`,
    item: (registry: string, item: string) =>
        `/registries/${registry}/items/${item}`,
    tokens: (registry: string, token?: string) =>
        `/registries/${registry}/tokens${token ? `?token=${encodeURIComponent(token)}` : ''}`,
    lint: (query?: { registry?: string; item?: string }) => {
        const search = new URLSearchParams(query).toString();

        return search ? `/lint?${search}` : '/lint';
    },
    studio: () => '/studio',
    preview: () => '/preview',
};

/** Reads one query parameter from an Inertia page url (path + query). */
export function queryParam(url: string, name: string): string | null {
    return new URLSearchParams(url.split('?')[1] ?? '').get(name);
}

/** Splits `@base/button` into its registry and item names. */
export function parseNamespaced(reference: string) {
    const match = /^@([^/]+)\/(.+)$/.exec(reference);

    return match ? { registry: match[1], item: match[2] } : null;
}

/** `components.json` fragment that registers a namespace. */
export function componentsJsonSnippet(registries: RegistryNamespace[]): string {
    return JSON.stringify(
        {
            registries: Object.fromEntries(
                registries.map((registry) => [
                    registry.namespace,
                    registry.urlTemplate,
                ]),
            ),
        },
        null,
        2,
    );
}
