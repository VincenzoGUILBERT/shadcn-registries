import { useState } from 'react';

function read<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') {
        return fallback;
    }

    try {
        const stored = localStorage.getItem(key);

        return stored === null ? fallback : (JSON.parse(stored) as T);
    } catch {
        return fallback;
    }
}

/** `useState` whose value is remembered in localStorage. */
export function usePersistedState<T>(key: string, fallback: T) {
    const [value, setValue] = useState(() => read(key, fallback));

    const update = (next: T) => {
        setValue(next);
        localStorage.setItem(key, JSON.stringify(next));
    };

    return [value, update] as const;
}
