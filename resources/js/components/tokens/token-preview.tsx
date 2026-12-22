import type { CSSProperties } from 'react';

import { Swatch } from '@/components/tokens/swatch';
import { TypeIcon } from '@/components/tokens/type-icon';
import type { TokenType } from '@/types/registry';

interface PreviewProps {
    type: TokenType;
    /** Value with every reference already substituted. */
    css: string;
}

const EASINGS: Record<string, number[]> = {
    linear: [0, 0, 1, 1],
    ease: [0.25, 0.1, 0.25, 1],
    'ease-in': [0.42, 0, 1, 1],
    'ease-out': [0, 0, 0.58, 1],
    'ease-in-out': [0.42, 0, 0.58, 1],
};

function parseEasing(css: string): number[] | null {
    const points = /^cubic-bezier\(([^)]+)\)$/.exec(css.trim())?.[1];

    return points
        ? points.split(',').map(Number)
        : (EASINGS[css.trim()] ?? null);
}

function EasingCurve({ css, className }: { css: string; className: string }) {
    const points = parseEasing(css);

    if (!points) {
        return <TypeIcon type="easing" />;
    }

    const [x1, y1, x2, y2] = points;

    return (
        <svg
            viewBox="-2 -6 28 36"
            className={className}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            aria-hidden
        >
            <path d="M0 24H24M0 24V0" className="opacity-30" />
            <path
                d={`M0 24C${x1 * 24} ${24 - y1 * 24} ${x2 * 24} ${24 - y2 * 24} 24 0`}
            />
        </svg>
    );
}

/** 16px glyph for table rows and chains. */
export function TokenGlyph({ type, css }: PreviewProps) {
    switch (type) {
        case 'color':
            return <Swatch css={css} />;
        case 'radius':
            return (
                <span
                    aria-hidden
                    className="size-4 shrink-0 border-t border-l border-foreground/60 bg-muted"
                    style={{ borderTopLeftRadius: css }}
                />
            );
        case 'shadow':
            return (
                <span
                    aria-hidden
                    className="size-4 shrink-0 rounded-sm border border-border bg-card"
                    style={{ boxShadow: css }}
                />
            );
        case 'easing':
            return <EasingCurve css={css} className="size-4 shrink-0" />;
        default:
            return (
                <span className="flex size-4 shrink-0 items-center justify-center">
                    <TypeIcon type={type} />
                </span>
            );
    }
}

const textProperty: Partial<Record<TokenType, keyof CSSProperties>> = {
    'font-family': 'fontFamily',
    'font-weight': 'fontWeight',
    'font-size': 'fontSize',
    'line-height': 'lineHeight',
};

/** Large specimen shown in the detail pane. */
export function TokenSpecimen({ type, css }: PreviewProps) {
    const property = textProperty[type];

    if (property) {
        return (
            <p className="max-h-32 overflow-hidden" style={{ [property]: css }}>
                The quick brown fox jumps over the lazy dog 0123456789
            </p>
        );
    }

    switch (type) {
        case 'color':
            return <Swatch css={css} className="h-14 w-full rounded-md" />;
        case 'radius':
            return (
                <span
                    className="block h-14 w-full border border-foreground/40 bg-muted"
                    style={{ borderRadius: css }}
                />
            );
        case 'shadow':
            return (
                <span
                    className="mx-auto block h-14 w-32 rounded-md border border-border bg-card"
                    style={{ boxShadow: css }}
                />
            );
        case 'dimension':
            return (
                <span
                    className="block h-4 max-w-full bg-foreground/70"
                    style={{ width: css }}
                />
            );
        case 'duration':
        case 'easing':
            return (
                <div className="flex items-center gap-4">
                    {type === 'easing' && (
                        <EasingCurve css={css} className="size-14 shrink-0" />
                    )}
                    <span className="relative block h-3 flex-1 rounded-full bg-muted">
                        <span
                            className="absolute top-0 size-3 motion-specimen rounded-full bg-primary"
                            style={
                                {
                                    [`--specimen-${type}`]: css,
                                } as CSSProperties
                            }
                        />
                    </span>
                </div>
            );
        case 'opacity':
            return (
                <span className="block h-14 w-full overflow-hidden rounded-md swatch-checker">
                    <span
                        className="block size-full bg-foreground"
                        style={{ opacity: css }}
                    />
                </span>
            );
        case 'blur':
            return (
                <span className="flex h-14 items-center justify-center overflow-hidden">
                    <span
                        className="text-2xl font-semibold"
                        style={{ filter: `blur(${css})` }}
                    >
                        Blur
                    </span>
                </span>
            );
        default:
            return (
                <span className="block truncate font-mono text-2xl tabular-nums">
                    {css}
                </span>
            );
    }
}
