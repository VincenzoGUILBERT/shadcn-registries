import {
    AlignCenterIcon,
    AlignLeftIcon,
    AlignRightIcon,
    BoldIcon,
    ItalicIcon,
    PlusIcon,
    RocketIcon,
    UnderlineIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '@/registry/base/ui/button';
import { Kbd, KbdGroup } from '@/registry/base/ui/kbd';
import { Separator } from '@/registry/base/ui/separator';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/registry/base/ui/tooltip';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { children, delay, shortcut, ...position } = props as Pick<
        ComponentProps<typeof TooltipContent>,
        'side' | 'align' | 'sideOffset'
    > & { children?: string; delay?: number; shortcut?: boolean };

    return (
        <TooltipProvider delay={delay}>
            <Tooltip>
                <TooltipTrigger render={<Button variant="outline" />}>
                    Hover or focus
                </TooltipTrigger>
                <TooltipContent {...position}>
                    {children}
                    {shortcut && <Kbd>L</Kbd>}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

const sides = ['top', 'right', 'bottom', 'left'] as const;

const formatting = [
    { label: 'Bold', key: 'B', icon: BoldIcon },
    { label: 'Italic', key: 'I', icon: ItalicIcon },
    { label: 'Underline', key: 'U', icon: UnderlineIcon },
];

const alignment = [
    { label: 'Align left', icon: AlignLeftIcon },
    { label: 'Align centre', icon: AlignCenterIcon },
    { label: 'Align right', icon: AlignRightIcon },
];

export const examples: DemoExample[] = [
    {
        name: 'sides',
        title: 'Sides',
        render: () => (
            <TooltipProvider>
                <div className="flex flex-wrap gap-3">
                    {sides.map((side) => (
                        <Tooltip key={side}>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="outline"
                                        className="capitalize"
                                    />
                                }
                            >
                                {side}
                            </TooltipTrigger>
                            <TooltipContent side={side}>
                                Shown on the {side}
                            </TooltipContent>
                        </Tooltip>
                    ))}
                </div>
            </TooltipProvider>
        ),
    },
    {
        name: 'icon-button',
        title: 'Icon button',
        description:
            'The tooltip repeats the accessible name, it does not replace it.',
        render: () => (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <Button size="icon" aria-label="New component" />
                        }
                    >
                        <PlusIcon />
                    </TooltipTrigger>
                    <TooltipContent>New component</TooltipContent>
                </Tooltip>
            </TooltipProvider>
        ),
    },
    {
        name: 'toolbar',
        title: 'Toolbar with shortcuts',
        description:
            'One provider: after the first tooltip, the next ones open at once.',
        render: () => (
            <TooltipProvider delay={400}>
                <div className="flex w-fit items-center gap-1 rounded-lg border p-1">
                    {formatting.map(({ label, key, icon: Icon }) => (
                        <Tooltip key={label}>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={label}
                                    />
                                }
                            >
                                <Icon />
                            </TooltipTrigger>
                            <TooltipContent>
                                {label}
                                <KbdGroup>
                                    <Kbd>⌘</Kbd>
                                    <Kbd>{key}</Kbd>
                                </KbdGroup>
                            </TooltipContent>
                        </Tooltip>
                    ))}
                    <Separator orientation="vertical" className="mx-1 my-1.5" />
                    {alignment.map(({ label, icon: Icon }) => (
                        <Tooltip key={label}>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={label}
                                    />
                                }
                            >
                                <Icon />
                            </TooltipTrigger>
                            <TooltipContent>{label}</TooltipContent>
                        </Tooltip>
                    ))}
                </div>
            </TooltipProvider>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled action',
        description:
            'A disabled button gets no pointer events, so the wrapper is the trigger.',
        render: () => (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <span
                                tabIndex={0}
                                className="inline-flex rounded-md outline-none focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring"
                            />
                        }
                    >
                        <Button disabled>
                            <RocketIcon data-icon="inline-start" />
                            Publish
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        Fix 3 lint errors before publishing
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        ),
    },
    {
        name: 'long',
        title: 'Longer text',
        description: 'Wraps at max-w-xs. Past two lines, prefer a popover.',
        render: () => (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <Button
                                variant="link"
                                className="font-mono text-xs"
                            />
                        }
                    >
                        --surface-border
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                        Hairline around cards, dialogs and menus. Ten percent of
                        the foreground colour, so it adapts to every preset.
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        ),
    },
];
