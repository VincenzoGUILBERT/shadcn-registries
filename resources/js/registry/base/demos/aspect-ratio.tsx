import { ImageIcon, PlayIcon } from 'lucide-react';

import { AspectRatio } from '@/registry/base/ui/aspect-ratio';
import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    ratio?: string;
    caption?: string;
}

const EMPTY_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

function parseRatio(ratio: string): number {
    const [width, height] = ratio.split('/').map(Number);

    return width / height;
}

export default function Demo(props: Record<string, unknown>) {
    const { ratio = '16 / 9', caption } = props as PlaygroundProps;

    return (
        <figure className="grid w-full max-w-sm gap-2">
            <AspectRatio
                ratio={parseRatio(ratio)}
                className="overflow-hidden rounded-lg"
            >
                <img
                    alt=""
                    src={EMPTY_IMAGE}
                    className="size-full bg-linear-to-br from-primary to-chart-3 object-cover"
                />
            </AspectRatio>
            <figcaption className="flex justify-between text-sm text-muted-foreground">
                {caption}
                <span className="font-mono text-xs">{ratio}</span>
            </figcaption>
        </figure>
    );
}

const templates = [
    { name: 'Dashboard', gradient: 'from-chart-1 to-chart-3', uses: '1,204' },
    { name: 'Changelog', gradient: 'from-chart-2 to-chart-4', uses: '862' },
    { name: 'Storefront', gradient: 'from-chart-3 to-chart-5', uses: '640' },
];

export const examples: DemoExample[] = [
    {
        name: 'ratios',
        title: 'Common ratios',
        render: () => (
            <div className="grid w-full max-w-2xl grid-cols-2 items-end gap-4 sm:grid-cols-4">
                {['21 / 9', '16 / 9', '1 / 1', '3 / 4'].map((ratio) => (
                    <AspectRatio
                        key={ratio}
                        ratio={parseRatio(ratio)}
                        className="flex items-center justify-center rounded-lg bg-muted font-mono text-xs text-muted-foreground"
                    >
                        {ratio}
                    </AspectRatio>
                ))}
            </div>
        ),
    },
    {
        name: 'gallery',
        title: 'Template gallery',
        description: 'Covers of any size line up in a grid.',
        render: () => (
            <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
                {templates.map(({ name, gradient, uses }) => (
                    <a
                        key={name}
                        href={`#${name.toLowerCase()}`}
                        className="group grid gap-2 text-sm"
                    >
                        <AspectRatio
                            ratio={4 / 3}
                            className="overflow-hidden rounded-lg border"
                        >
                            <img
                                alt=""
                                src={EMPTY_IMAGE}
                                className={`size-full bg-linear-to-br object-cover transition-transform group-hover:scale-105 ${gradient}`}
                            />
                        </AspectRatio>
                        <span className="flex justify-between font-medium">
                            {name}
                            <span className="font-normal text-muted-foreground tabular-nums">
                                {uses} uses
                            </span>
                        </span>
                    </a>
                ))}
            </div>
        ),
    },
    {
        name: 'video',
        title: 'Video poster',
        description: 'Children can be positioned over the media.',
        render: () => (
            <AspectRatio
                ratio={16 / 9}
                className="w-full max-w-md overflow-hidden rounded-xl"
            >
                <img
                    alt=""
                    src={EMPTY_IMAGE}
                    className="size-full bg-linear-to-tr from-chart-5 to-chart-2 object-cover"
                />
                <Button
                    variant="secondary"
                    size="icon-lg"
                    aria-label="Play the tour"
                    className="absolute inset-0 m-auto"
                >
                    <PlayIcon />
                </Button>
                <Badge
                    variant="secondary"
                    className="absolute right-3 bottom-3 tabular-nums"
                >
                    2:48
                </Badge>
            </AspectRatio>
        ),
    },
    {
        name: 'placeholder',
        title: 'Empty slot',
        description: 'Reserves the space before an image is chosen.',
        render: () => (
            <AspectRatio
                ratio={16 / 9}
                className="flex w-full max-w-sm flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground"
            >
                <ImageIcon className="size-5" />
                Add a cover, 1600 by 900 or larger
            </AspectRatio>
        ),
    },
];
