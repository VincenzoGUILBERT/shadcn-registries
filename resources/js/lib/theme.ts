import { createStore } from '@/lib/store';

export type ColorMode = 'light' | 'dark';
export type ModePreference = ColorMode | 'system';

export interface ThemeState {
    preference: ModePreference;
    /** Mode actually on screen once the system preference is resolved. */
    mode: ColorMode;
    /** Active preset name, null for the registry's own tokens. */
    preset: string | null;
}

/** Keys are also read by the no-flash script in `app.blade.php`. */
const MODE_KEY = 'forge:mode';
const PRESET_KEY = 'forge:preset';

const isBrowser = typeof window !== 'undefined';
const systemDark = isBrowser
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

function resolveMode(preference: ModePreference): ColorMode {
    if (preference !== 'system') {
        return preference;
    }

    return systemDark?.matches ? 'dark' : 'light';
}

function readState(): ThemeState {
    const stored = isBrowser ? localStorage.getItem(MODE_KEY) : null;
    const preference: ModePreference =
        stored === 'light' || stored === 'dark' ? stored : 'system';

    return {
        preference,
        mode: resolveMode(preference),
        preset: isBrowser ? localStorage.getItem(PRESET_KEY) : null,
    };
}

export const themeStore = createStore<ThemeState>(readState());

function commit(next: ThemeState) {
    const root = document.documentElement;

    root.classList.toggle('dark', next.mode === 'dark');

    if (next.preset) {
        root.dataset.preset = next.preset;
        localStorage.setItem(PRESET_KEY, next.preset);
    } else {
        delete root.dataset.preset;
        localStorage.removeItem(PRESET_KEY);
    }

    if (next.preference === 'system') {
        localStorage.removeItem(MODE_KEY);
    } else {
        localStorage.setItem(MODE_KEY, next.preference);
    }

    themeStore.set(next);
}

export function setModePreference(preference: ModePreference) {
    commit({
        ...themeStore.get(),
        preference,
        mode: resolveMode(preference),
    });
}

export function toggleMode() {
    setModePreference(themeStore.get().mode === 'dark' ? 'light' : 'dark');
}

export function setPreset(preset: string | null) {
    commit({ ...themeStore.get(), preset });
}

systemDark?.addEventListener('change', () => {
    const state = themeStore.get();

    if (state.preference === 'system') {
        commit({ ...state, mode: resolveMode('system') });
    }
});
