/**
 * Groups entries by category, in manifest order, then whatever categories the
 * manifest does not list. Empty categories are left out.
 */
export function groupByCategory<T extends { category: string }>(
    entries: T[],
    order: string[],
): [category: string, entries: T[]][] {
    const groups = Map.groupBy(entries, (entry) => entry.category);

    return [...new Set([...order, ...groups.keys()])].flatMap((category) => {
        const group = groups.get(category);

        return group ? [[category, group] as [string, T[]]] : [];
    });
}
