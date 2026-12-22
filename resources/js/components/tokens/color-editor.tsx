import type { CSSProperties } from 'react';

import { Swatch } from '@/components/tokens/swatch';
import {
    channelGradient,
    formatOklch,
    oklchChannels,
    oklchToHex,
    resolveOklch,
} from '@/lib/color';
import {
    Popover,
    PopoverContent,
    PopoverTitle,
    PopoverTrigger,
} from '@/registry/base/ui/popover';
import { Slider } from '@/registry/base/ui/slider';

interface ColorEditorProps {
    /** Resolved colour currently in the field. */
    css: string;
    label: string;
    onChange: (css: string) => void;
}

/** Swatch that opens oklch sliders and the system colour picker. */
export function ColorEditor({ css, label, onChange }: ColorEditorProps) {
    const color = resolveOklch(css);

    return (
        <Popover>
            <PopoverTrigger
                aria-label={`Edit ${label} colour`}
                title="Open colour editor"
                className="shrink-0 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
                <Swatch css={css} className="block size-5" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 gap-3 p-3">
                <PopoverTitle className="sr-only">{label} colour</PopoverTitle>
                {color ? (
                    <>
                        <Swatch css={css} className="h-12 w-full rounded-md" />
                        {oklchChannels.map(({ channel, label, max, step }) => (
                            <div key={channel} className="grid gap-1.5">
                                <div className="flex justify-between text-xs">
                                    <span>{label}</span>
                                    <span className="font-mono text-muted-foreground tabular-nums">
                                        {color[channel]}
                                    </span>
                                </div>
                                <Slider
                                    aria-label={label}
                                    value={[color[channel]]}
                                    max={max}
                                    step={step}
                                    className="[&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-track]]:bg-(image:--channel-track)"
                                    style={
                                        {
                                            '--channel-track': channelGradient(
                                                color,
                                                channel,
                                            ),
                                        } as CSSProperties
                                    }
                                    onValueChange={(next) => {
                                        const value = Array.isArray(next)
                                            ? next[0]
                                            : next;

                                        onChange(
                                            formatOklch({
                                                ...color,
                                                [channel]: value,
                                            }),
                                        );
                                    }}
                                />
                            </div>
                        ))}
                        <label className="flex items-center justify-between text-xs">
                            System picker
                            <input
                                type="color"
                                value={oklchToHex(color)}
                                className="h-6 w-12 cursor-pointer rounded-sm border border-input bg-transparent p-0.5"
                                onChange={(event) => {
                                    const picked = resolveOklch(
                                        event.target.value,
                                    );

                                    if (picked) {
                                        onChange(
                                            formatOklch({
                                                ...picked,
                                                alpha: color.alpha,
                                            }),
                                        );
                                    }
                                }}
                            />
                        </label>
                    </>
                ) : (
                    <p className="text-xs text-muted-foreground">
                        This value is not a colour yet. Type one in the field or
                        reference a token.
                    </p>
                )}
            </PopoverContent>
        </Popover>
    );
}
