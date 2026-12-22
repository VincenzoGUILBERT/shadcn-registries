import { cn } from 'cn';

import type { TokenTier } from '@/types/registry';

const levels: Record<TokenTier, number> = {
    primitive: 1,
    semantic: 2,
    component: 3,
};

const barHeights = ['h-1', 'h-2', 'h-3'];

/** Three steps, filled up to the tier: readable under any palette. */
export function TierMark({
    tier,
    className,
}: {
    tier: TokenTier;
    className?: string;
}) {
    return (
        <span
            role="img"
            aria-label={`${tier} tier`}
            title={`Tier ${levels[tier]}, ${tier}`}
            className={cn(
                'inline-flex h-3 shrink-0 items-end gap-px',
                className,
            )}
        >
            {barHeights.map((height, index) => (
                <span
                    key={height}
                    className={cn(
                        'w-1',
                        height,
                        index < levels[tier]
                            ? 'bg-foreground/70'
                            : 'bg-foreground/15',
                    )}
                />
            ))}
        </span>
    );
}
