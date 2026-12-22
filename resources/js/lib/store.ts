export interface Store<T> {
    get: () => T;
    set: (next: T) => void;
    subscribe: (listener: () => void) => () => void;
}

/** Minimal external store, consumed in React through `useStore`. */
export function createStore<T>(initial: T): Store<T> {
    let state = initial;
    const listeners = new Set<() => void>();

    return {
        get: () => state,
        set: (next) => {
            if (Object.is(next, state)) {
                return;
            }

            state = next;
            listeners.forEach((listener) => listener());
        },
        subscribe: (listener) => {
            listeners.add(listener);

            return () => {
                listeners.delete(listener);
            };
        },
    };
}
