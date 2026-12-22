import type { Control, DemoModule } from '@/types/registry';

type Loader = () => Promise<DemoModule>;

interface DemoSource {
    modules: Record<string, Loader>;
    /** Extracts the registry (or draft) id and the item name from a path. */
    pattern: RegExp;
}

/** Add an entry here to serve demos from another location (e.g. drafts). */
const sources: DemoSource[] = [
    {
        modules: import.meta.glob<DemoModule>(
            '/resources/js/registry/*/demos/*.tsx',
        ),
        pattern: /\/registry\/([^/]+)\/demos\/([^/]+)\.tsx$/,
    },
    {
        // Drafts change all the time: they are left out of production builds.
        modules: import.meta.env.DEV
            ? import.meta.glob<DemoModule>(
                  '/resources/js/registry/_drafts/*/demos/*.tsx',
              )
            : {},
        pattern: /\/registry\/(_drafts\/[^/]+)\/demos\/([^/]+)\.tsx$/,
    },
];

const loaders = new Map<string, Loader>();

for (const { modules, pattern } of sources) {
    for (const [path, load] of Object.entries(modules)) {
        const match = pattern.exec(path);

        if (match) {
            loaders.set(`${match[1]}/${match[2]}`, load);
        }
    }
}

const controlFiles = import.meta.glob<Control[] | undefined>(
    '/resources/js/registry/*/items/*.json',
    { import: 'controls' },
);

const pending = new Map<string, Promise<DemoModule>>();
const pendingDefaults = new Map<string, Promise<Record<string, unknown>>>();

export function hasDemoModule(registry: string, item: string): boolean {
    return loaders.has(`${registry}/${item}`);
}

/** Cached module promise, stable across renders so it can be passed to `use`. */
export function loadDemo(
    registry: string,
    item: string,
): Promise<DemoModule> | null {
    const key = `${registry}/${item}`;
    const cached = pending.get(key);

    if (cached) {
        return cached;
    }

    const load = loaders.get(key);

    if (!load) {
        return null;
    }

    const promise = load();
    pending.set(key, promise);

    return promise;
}

/** Default control values of an item, cached like the demo itself. */
export function loadDemoDefaults(
    registry: string,
    item: string,
): Promise<Record<string, unknown>> {
    const path = `/resources/js/registry/${registry}/items/${item}.json`;
    const cached = pendingDefaults.get(path);

    if (cached) {
        return cached;
    }

    const promise = (
        controlFiles[path]?.() ?? Promise.resolve<undefined>(undefined)
    ).then((controls = []) =>
        Object.fromEntries(
            controls.map((control) => [control.prop, control.default]),
        ),
    );
    pendingDefaults.set(path, promise);

    return promise;
}
