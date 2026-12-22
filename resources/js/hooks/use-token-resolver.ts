import { useStore } from '@/hooks/use-store';
import { useTheme } from '@/hooks/use-theme';
import { tokenEditsStore } from '@/lib/token-edits';
import { createTokenResolver } from '@/lib/tokens';
import type { Preset, Token } from '@/types/registry';

/** Resolver following the active preset, the mode and unsaved edits. */
export function useTokenResolver(tokens: Token[], presets: Preset[]) {
    const { mode, preset: active } = useTheme();
    const edits = useStore(tokenEditsStore);
    const preset = presets.find(({ name }) => name === active) ?? null;

    return {
        resolver: createTokenResolver(tokens, edits, preset),
        mode,
        edits,
        preset,
    };
}
