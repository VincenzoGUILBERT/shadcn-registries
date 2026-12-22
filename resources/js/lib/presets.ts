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
