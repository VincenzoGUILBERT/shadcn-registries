import { useEffect, useEffectEvent } from 'react';

interface HotkeyOptions {
    /** Requires ⌘ or Ctrl, and then also fires while typing in a field. */
    mod?: boolean;
}

function isTyping(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
            target.closest(
                'input, textarea, select, [role="tree"], [role="dialog"], [role="listbox"], [role="menu"]',
            ) !== null)
    );
}

export function useHotkey(
    key: string,
    handler: () => void,
    { mod = false }: HotkeyOptions = {},
) {
    const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
        if (
            event.defaultPrevented ||
            event.key.toLowerCase() !== key ||
            (event.metaKey || event.ctrlKey) !== mod ||
            event.altKey ||
            (!mod && isTyping(event.target))
        ) {
            return;
        }

        event.preventDefault();
        handler();
    });

    useEffect(() => {
        const listener = (event: KeyboardEvent) => onKeyDown(event);
        window.addEventListener('keydown', listener);

        return () => window.removeEventListener('keydown', listener);
    }, []);
}
