import {
    BlendIcon,
    CaseSensitiveIcon,
    CircleDashedIcon,
    DropletIcon,
    HashIcon,
    LayersIcon,
    PaletteIcon,
    RulerIcon,
    ShapesIcon,
    SplineIcon,
    SquareRoundCornerIcon,
    SquareStackIcon,
    TimerIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import type { TokenType } from '@/types/registry';

const icons: Record<TokenType, LucideIcon> = {
    color: PaletteIcon,
    dimension: RulerIcon,
    radius: SquareRoundCornerIcon,
    shadow: SquareStackIcon,
    duration: TimerIcon,
    easing: SplineIcon,
    'z-index': LayersIcon,
    'font-family': CaseSensitiveIcon,
    'font-weight': CaseSensitiveIcon,
    'font-size': CaseSensitiveIcon,
    'line-height': CaseSensitiveIcon,
    opacity: BlendIcon,
    blur: DropletIcon,
    number: HashIcon,
    other: ShapesIcon,
};

export function TypeIcon({
    type,
    className,
}: {
    type: TokenType;
    className?: string;
}) {
    const Icon = icons[type] ?? CircleDashedIcon;

    return (
        <Icon
            className={className ?? 'size-3.5 shrink-0 text-muted-foreground'}
            aria-label={type}
        />
    );
}
