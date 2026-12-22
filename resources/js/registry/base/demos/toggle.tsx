import {
    BoldIcon,
    BookmarkIcon,
    ItalicIcon,
    PinIcon,
    StarIcon,
    UnderlineIcon,
    WrapTextIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

import { Separator } from '@/registry/base/ui/separator';
import { Toggle } from '@/registry/base/ui/toggle';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { icon, children, ...rest } = props as ComponentProps<
        typeof Toggle
    > & { icon?: boolean };

    return (
        <Toggle key={String(rest.defaultPressed)} {...rest}>
            {icon && <BookmarkIcon data-icon="inline-start" />}
            {children}
        </Toggle>
    );
}

function StarToggle() {
    const [starred, setStarred] = useState(true);

    return (
        <Toggle
            variant="outline"
            pressed={starred}
            onPressedChange={setStarred}
        >
            <StarIcon
                data-icon="inline-start"
                className={starred ? 'fill-current' : undefined}
            />
            {starred ? 'Starred' : 'Star'}
            <span className="text-muted-foreground tabular-nums">
                {starred ? 1249 : 1248}
            </span>
        </Toggle>
    );
}

function WrapToggle() {
    const [wrap, setWrap] = useState(false);

    return (
        <div className="w-full max-w-sm overflow-hidden rounded-lg border">
            <div className="flex items-center justify-between border-b py-1 pr-1 pl-3">
                <span className="font-mono text-xs text-muted-foreground">
                    components.json
                </span>
                <Toggle size="sm" pressed={wrap} onPressedChange={setWrap}>
                    <WrapTextIcon data-icon="inline-start" />
                    Wrap
                </Toggle>
            </div>
            <pre
                className={`p-3 font-mono text-xs ${wrap ? 'break-all whitespace-pre-wrap' : 'overflow-x-auto'}`}
            >
                {
                    '"registries": { "@base": "https://forge.example.com/r/base/{name}.json" }'
                }
            </pre>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Toggle>Show grid</Toggle>
                <Toggle variant="outline">Show grid</Toggle>
            </div>
        ),
    },
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Toggle variant="outline" size="sm">
                    Small
                </Toggle>
                <Toggle variant="outline">Default</Toggle>
                <Toggle variant="outline" size="lg">
                    Large
                </Toggle>
            </div>
        ),
    },
    {
        name: 'states',
        title: 'States',
        description: 'Pressed, disabled, and disabled while pressed.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Toggle variant="outline" defaultPressed>
                    <PinIcon data-icon="inline-start" />
                    Pinned
                </Toggle>
                <Toggle variant="outline" disabled>
                    <PinIcon data-icon="inline-start" />
                    Pin
                </Toggle>
                <Toggle variant="outline" disabled defaultPressed>
                    <PinIcon data-icon="inline-start" />
                    Pinned by admin
                </Toggle>
            </div>
        ),
    },
    {
        name: 'icon-only',
        title: 'Icon only',
        description: 'Give each one an accessible name.',
        render: () => (
            <div className="flex w-fit items-center gap-1 rounded-lg border p-1">
                <Toggle size="sm" aria-label="Bold" defaultPressed>
                    <BoldIcon />
                </Toggle>
                <Toggle size="sm" aria-label="Italic">
                    <ItalicIcon />
                </Toggle>
                <Toggle size="sm" aria-label="Underline">
                    <UnderlineIcon />
                </Toggle>
                <Separator orientation="vertical" className="mx-1" />
                <Toggle size="sm" aria-label="Bookmark">
                    <BookmarkIcon />
                </Toggle>
            </div>
        ),
    },
    {
        name: 'star',
        title: 'Changing label',
        description: 'Controlled: icon, label and count follow the state.',
        render: () => <StarToggle />,
    },
    {
        name: 'wrap-lines',
        title: 'In a toolbar',
        render: () => <WrapToggle />,
    },
];
