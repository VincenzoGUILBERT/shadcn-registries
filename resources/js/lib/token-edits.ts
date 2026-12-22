import { createStore } from '@/lib/store';
import { themeStore } from '@/lib/theme';
import { isValidValue, sameValues, tokenValues, valueFor } from '@/lib/tokens';
import type { TokenValues } from '@/lib/tokens';
import type { Token, TokenChange } from '@/types/registry';

export interface TokenEdit {
    token: Token;
    next: TokenValues;
}

/** Unsaved edits, keyed by token name. */
export type TokenEdits = Record<string, TokenEdit>;

/**
 * Lives outside React so that edits survive navigation: a token can be changed
 * in the explorer, then judged on any component page before it is saved.
 */
export const tokenEditsStore = createStore<TokenEdits>({});

const applied = new Set<string>();

/** Mirrors the edits on `<html>`, for the mode currently on screen. */
function applyEdits() {
    if (typeof document === 'undefined') {
        return;
    }

    const { style } = document.documentElement;
    const { mode } = themeStore.get();
    const edits = tokenEditsStore.get();

    for (const name of applied) {
        if (!edits[name]) {
            style.removeProperty(`--${name}`);
            applied.delete(name);
        }
    }

    for (const [name, { token, next }] of Object.entries(edits)) {
        const css = valueFor(next, mode);

        if (css === valueFor(tokenValues(token), mode)) {
            style.removeProperty(`--${name}`);
            applied.delete(name);
        } else if (isValidValue(token.type, css)) {
            // While a value is half typed, the last valid one stays on screen.
            style.setProperty(`--${name}`, css);
            applied.add(name);
        }
    }
}

tokenEditsStore.subscribe(applyEdits);
themeStore.subscribe(applyEdits);

export function setTokenEdit(token: Token, next: TokenValues) {
    if (sameValues(tokenValues(token), next)) {
        revertTokenEdit(token.name);

        return;
    }

    tokenEditsStore.set({
        ...tokenEditsStore.get(),
        [token.name]: { token, next },
    });
}

export function revertTokenEdit(name: string) {
    const { [name]: _reverted, ...rest } = tokenEditsStore.get();

    tokenEditsStore.set(rest);
}

/** Drops the edits of one registry, or all of them. */
export function clearTokenEdits(registry?: string) {
    tokenEditsStore.set(
        Object.fromEntries(
            Object.entries(tokenEditsStore.get()).filter(
                ([, edit]) =>
                    registry !== undefined && edit.token.registry !== registry,
            ),
        ),
    );
}

export function toTokenChange({ token, next }: TokenEdit): TokenChange {
    return next.value === null
        ? {
              name: token.name,
              light: next.light ?? '',
              dark: next.dark ?? '',
          }
        : { name: token.name, value: next.value };
}

/** Pending edits as a stylesheet, to paste in any project. */
export function editsToCss(edits: TokenEdit[]): string {
    const block = (selector: string, slot: 'light' | 'dark') => {
        const lines = edits
            .filter(({ next }) => slot === 'light' || next.value === null)
            .map(
                ({ token, next }) =>
                    `  --${token.name}: ${valueFor(next, slot)};`,
            );

        return lines.length ? `${selector} {\n${lines.join('\n')}\n}` : '';
    };

    return [block(':root', 'light'), block('.dark', 'dark')]
        .filter(Boolean)
        .join('\n\n');
}
