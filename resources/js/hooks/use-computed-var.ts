import { useSyncExternalStore } from 'react';

function subscribe(listener: () => void) {
    const observer = new MutationObserver(listener);
    observer.observe(document.documentElement, {
        attributeFilter: ['class', 'style', 'data-preset'],
    });

    return () => observer.disconnect();
}

/**
 * Value a custom property currently has on `<html>`, with its references
 * substituted. Follows the mode, the preset and live token edits.
 */
export function useComputedVar(name: string): string {
    return useSyncExternalStore(
        subscribe,
        () =>
            getComputedStyle(document.documentElement)
                .getPropertyValue(`--${name}`)
                .trim(),
        () => '',
    );
}
