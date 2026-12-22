import { QuoteIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import type { CarouselApi } from '@/registry/base/ui/carousel';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/registry/base/ui/carousel';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    orientation?: 'horizontal' | 'vertical';
    perView?: number;
    loop?: boolean;
}

const EMPTY_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

const slides = [
    { title: 'Token tiers', gradient: 'from-chart-1 to-chart-3' },
    { title: 'Presets', gradient: 'from-chart-2 to-chart-4' },
    { title: 'Playground', gradient: 'from-chart-3 to-chart-5' },
    { title: 'Lint report', gradient: 'from-chart-4 to-chart-1' },
    { title: 'Drafts', gradient: 'from-chart-5 to-chart-2' },
];

const basis: Record<number, string> = {
    1: 'basis-full',
    2: 'basis-1/2',
    3: 'basis-1/3',
};

export default function Demo(props: Record<string, unknown>) {
    const { orientation, perView = 1, loop } = props as PlaygroundProps;
    const isVertical = orientation === 'vertical';

    return (
        <div className="w-full max-w-md px-12 py-12">
            <Carousel
                key={`${orientation}-${loop}`}
                orientation={orientation}
                opts={{ loop, align: 'start' }}
                aria-label="Feature tour"
            >
                <CarouselContent className={isVertical ? 'h-64' : undefined}>
                    {slides.map(({ title }, index) => (
                        <CarouselItem key={title} className={basis[perView]}>
                            <div className="flex h-full min-h-20 flex-col items-center justify-center gap-1 rounded-lg border bg-card p-4 text-center text-card-foreground">
                                <span className="text-2xl font-semibold tabular-nums">
                                    {index + 1}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {title}
                                </span>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
        </div>
    );
}

function CoverCarousel() {
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        if (!api) {
            return;
        }

        const update = () => setCurrent(api.selectedScrollSnap());

        api.on('select', update);

        return () => {
            api.off('select', update);
        };
    }, [api]);

    return (
        <div className="grid w-full max-w-md gap-3">
            <Carousel
                setApi={setApi}
                opts={{ loop: true }}
                aria-label="Product screenshots"
            >
                <CarouselContent>
                    {slides.map(({ title, gradient }) => (
                        <CarouselItem key={title}>
                            <figure className="relative overflow-hidden rounded-xl">
                                <img
                                    alt=""
                                    src={EMPTY_IMAGE}
                                    className={`aspect-video w-full bg-linear-to-br object-cover ${gradient}`}
                                />
                                <figcaption className="absolute bottom-3 left-3">
                                    <Badge variant="secondary">{title}</Badge>
                                </figcaption>
                            </figure>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious variant="secondary" className="left-3" />
                <CarouselNext variant="secondary" className="right-3" />
            </Carousel>
            <div className="flex justify-center gap-1">
                {slides.map(({ title }, index) => (
                    <Button
                        key={title}
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Show ${title}`}
                        aria-current={index === current}
                        className="group/dot"
                        onClick={() => api?.scrollTo(index)}
                    >
                        <span className="size-2 rounded-full bg-border transition-all group-aria-[current=true]/dot:w-4 group-aria-[current=true]/dot:bg-primary" />
                    </Button>
                ))}
            </div>
        </div>
    );
}

const templates = [
    ['Dashboard', 'Charts, filters and a data table.'],
    ['Settings', 'Tabs, forms and a danger zone.'],
    ['Inbox', 'Resizable list and detail panes.'],
    ['Checkout', 'Steps, summary and payment.'],
    ['Docs', 'Navigation, search and code.'],
];

const quotes = [
    {
        text: 'We rebranded eleven internal tools by editing one preset file.',
        name: 'Margaret Hamilton',
        role: 'Design systems lead',
    },
    {
        text: 'The linter ended the debate about one-off hex codes for good.',
        name: 'Edsger Dijkstra',
        role: 'Front-end engineer',
    },
    {
        text: 'Installing a component takes seconds, and the code is ours to change.',
        name: 'Radia Perlman',
        role: 'Product engineer',
    },
];

export const examples: DemoExample[] = [
    {
        name: 'gallery',
        title: 'Gallery with dots',
        description: 'setApi exposes the current slide, here drawn as dots.',
        render: () => <CoverCarousel />,
    },
    {
        name: 'cards',
        title: 'Several per view',
        description: 'Give the items a basis; the track snaps to each card.',
        render: () => (
            <div className="w-full max-w-2xl px-12">
                <Carousel opts={{ align: 'start' }} aria-label="Templates">
                    <CarouselContent>
                        {templates.map(([title, description]) => (
                            <CarouselItem
                                key={title}
                                className="py-1 sm:basis-1/2 md:basis-1/3"
                            >
                                <Card size="sm" className="h-full ring-inset">
                                    <CardHeader>
                                        <CardTitle>{title}</CardTitle>
                                        <CardDescription>
                                            {description}
                                        </CardDescription>
                                    </CardHeader>
                                </Card>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                </Carousel>
            </div>
        ),
    },
    {
        name: 'testimonials',
        title: 'Testimonials',
        render: () => (
            <div className="w-full max-w-lg px-12">
                <Carousel opts={{ loop: true }} aria-label="Testimonials">
                    <CarouselContent>
                        {quotes.map(({ text, name, role }) => (
                            <CarouselItem key={name}>
                                <blockquote className="grid justify-items-center gap-3 text-center">
                                    <QuoteIcon className="size-5 text-muted-foreground" />
                                    <p className="text-balance">{text}</p>
                                    <footer className="text-sm">
                                        <span className="font-medium">
                                            {name}
                                        </span>
                                        <span className="block text-muted-foreground">
                                            {role}
                                        </span>
                                    </footer>
                                </blockquote>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious variant="ghost" />
                    <CarouselNext variant="ghost" />
                </Carousel>
            </div>
        ),
    },
    {
        name: 'vertical',
        title: 'Vertical',
        description: 'A vertical track needs a fixed height.',
        render: () => (
            <div className="w-full max-w-xs py-12">
                <Carousel
                    orientation="vertical"
                    opts={{ align: 'start' }}
                    aria-label="Announcements"
                >
                    <CarouselContent className="h-48">
                        {[
                            [
                                'Presets are here',
                                'Switch the look in one click.',
                            ],
                            ['Faster previews', 'Demos now load on demand.'],
                            ['New chart types', 'Radar and radial charts.'],
                            ['Token search', 'Press the shortcut and type.'],
                        ].map(([title, detail]) => (
                            <CarouselItem key={title} className="basis-1/2">
                                <Card
                                    size="sm"
                                    className="h-full justify-center shadow-none ring-inset"
                                >
                                    <CardContent className="gap-1">
                                        <p className="font-medium">{title}</p>
                                        <p className="text-muted-foreground">
                                            {detail}
                                        </p>
                                    </CardContent>
                                </Card>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                </Carousel>
            </div>
        ),
    },
];
