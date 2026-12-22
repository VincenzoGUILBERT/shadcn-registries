import { Volume1Icon, Volume2Icon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import { Slider } from '@/registry/base/ui/slider';
import type { DemoExample } from '@/types/registry';

type PlaygroundProps = Pick<
    ComponentProps<typeof Slider>,
    'orientation' | 'step' | 'disabled'
> & { value?: number; range?: boolean };

export default function Demo(props: Record<string, unknown>) {
    const {
        orientation,
        value = 60,
        step,
        range,
        disabled,
    } = props as PlaygroundProps;
    const initial = range ? [Math.round(value / 2), value] : [value];

    return (
        <Slider
            key={`${orientation}-${initial.join('-')}`}
            aria-label="Playground slider"
            orientation={orientation}
            defaultValue={initial}
            step={step}
            disabled={disabled}
            className={orientation === 'vertical' ? 'h-48' : 'max-w-sm'}
        />
    );
}

interface LabelledSliderProps {
    id: string;
    label: string;
    initial: number[];
    min?: number;
    max?: number;
    step?: number;
    format: (values: readonly number[]) => string;
}

function LabelledSlider({
    id,
    label,
    initial,
    format,
    ...range
}: LabelledSliderProps) {
    const [value, setValue] = useState<readonly number[]>(initial);

    return (
        <div className="grid w-full max-w-sm gap-3">
            <div className="flex items-baseline justify-between text-sm">
                <span id={`slider-demo-${id}`} className="font-medium">
                    {label}
                </span>
                <span className="text-muted-foreground tabular-nums">
                    {format(value)}
                </span>
            </div>
            <Slider
                aria-labelledby={`slider-demo-${id}`}
                value={value}
                onValueChange={(next) =>
                    setValue(typeof next === 'number' ? [next] : next)
                }
                {...range}
            />
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'with-value',
        title: 'With value',
        description: 'Controlled, so the label can show the current value.',
        render: () => (
            <LabelledSlider
                id="opacity"
                label="Overlay opacity"
                initial={[40]}
                format={([value]) => `${value}%`}
            />
        ),
    },
    {
        name: 'range',
        title: 'Range',
        description: 'Two values draw two thumbs.',
        render: () => (
            <LabelledSlider
                id="price"
                label="Price range"
                initial={[120, 380]}
                min={0}
                max={500}
                step={10}
                format={([from, to]) => `$${from} to $${to}`}
            />
        ),
    },
    {
        name: 'with-icons',
        title: 'With icons',
        render: () => (
            <div className="flex w-full max-w-xs items-center gap-3 text-muted-foreground">
                <Volume1Icon className="size-4 shrink-0" />
                <Slider aria-label="Volume" defaultValue={[70]} />
                <Volume2Icon className="size-4 shrink-0" />
            </div>
        ),
    },
    {
        name: 'vertical',
        title: 'Vertical',
        render: () => (
            <div className="flex h-44 gap-8">
                {[
                    ['60 Hz', 45],
                    ['250 Hz', 70],
                    ['1 kHz', 55],
                    ['4 kHz', 80],
                ].map(([band, level]) => (
                    <div
                        key={band}
                        className="flex flex-col items-center gap-2"
                    >
                        <Slider
                            aria-label={String(band)}
                            orientation="vertical"
                            defaultValue={[Number(level)]}
                            className="min-h-0 flex-1"
                        />
                        <span className="text-xs text-muted-foreground">
                            {band}
                        </span>
                    </div>
                ))}
            </div>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled',
        render: () => (
            <Slider
                aria-label="Locked quota"
                defaultValue={[30]}
                disabled
                className="max-w-sm"
            />
        ),
    },
    {
        name: 'image-settings',
        title: 'Settings panel',
        render: () => (
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Image export</CardTitle>
                    <CardDescription>
                        Applied to every preview in this registry.
                    </CardDescription>
                </CardHeader>
                <CardContent className="gap-6">
                    <LabelledSlider
                        id="quality"
                        label="Quality"
                        initial={[82]}
                        format={([value]) => `${value}%`}
                    />
                    <LabelledSlider
                        id="scale"
                        label="Scale"
                        initial={[2]}
                        min={1}
                        max={4}
                        format={([value]) => `${value}x`}
                    />
                </CardContent>
            </Card>
        ),
    },
];
