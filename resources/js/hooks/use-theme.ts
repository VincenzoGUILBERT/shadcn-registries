import { useStore } from '@/hooks/use-store';
import { themeStore } from '@/lib/theme';

export function useTheme() {
    return useStore(themeStore);
}
