import { useStore } from '@/hooks/use-store';
import { useTheme } from '@/hooks/use-theme';
import { activePreset } from '@/lib/presets';
import { tokenEditsStore } from '@/lib/token-edits';
import { createTokenResolver } from '@/lib/tokens';
import type { Preset, Token } from '@/types/registry';

/** Resolver following the active preset, the mode and unsaved edits. */
export function useTokenResolver(tokens: Token[], presets: Preset[]) {
    const { mode, preset: active } = useTheme();
    const edits = useStore(tokenEditsStore);
    const preset = activePreset(presets, active);

    return {
        resolver: createTokenResolver(tokens, edits, preset),
        mode,
        edits,
        preset,
    };
}
