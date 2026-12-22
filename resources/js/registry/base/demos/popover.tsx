import { BellIcon, InfoIcon, Settings2Icon, Share2Icon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from '@/registry/base/ui/popover';
import { Switch } from '@/registry/base/ui/switch';
import { Textarea } from '@/registry/base/ui/textarea';
import type { DemoExample } from '@/types/registry';

const dimensions = [
    { id: 'width', label: 'Width', value: '320' },
    { id: 'height', label: 'Height', value: '180' },
    { id: 'gap', label: 'Gap', value: '12' },
];

export default function Demo(props: Record<string, unknown>) {
    const { title, description, ...position } = props as Pick<
        ComponentProps<typeof PopoverContent>,
        'side' | 'align' | 'sideOffset'
    > & { title?: string; description?: string };

    return (
        <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>
                Open popover
            </PopoverTrigger>
            <PopoverContent {...position}>
                <PopoverHeader>
                    <PopoverTitle>{title}</PopoverTitle>
                    <PopoverDescription>{description}</PopoverDescription>
                </PopoverHeader>
                <div className="grid gap-2">
                    {dimensions.map(({ id, label, value }) => (
                        <div
                            key={id}
                            className="grid grid-cols-3 items-center gap-4"
                        >
                            <Label htmlFor={`popover-demo-${id}`}>
                                {label}
                            </Label>
                            <Input
                                id={`popover-demo-${id}`}
                                className="col-span-2 h-8"
                                defaultValue={value}
                            />
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}

const alignments = ['start', 'center', 'end'] as const;

const notifications = [
    {
        id: 1,
        text: 'Grace approved your token change',
        time: '4 min',
        unread: true,
    },
    { id: 2, text: 'Release 1.4.0 is live', time: '1 h', unread: true },
    { id: 3, text: 'Linus commented on button', time: 'Yesterday' },
];

function FeedbackPopover() {
    const [open, setOpen] = useState(false);
    const [sent, setSent] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger render={<Button variant="outline" />}>
                {sent ? 'Thanks for the feedback' : 'Send feedback'}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-80">
                <form
                    className="grid gap-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        setSent(true);
                        setOpen(false);
                    }}
                >
                    <Label htmlFor="popover-demo-feedback">
                        What could work better?
                    </Label>
                    <Textarea
                        id="popover-demo-feedback"
                        placeholder="The token search should match descriptions"
                        required
                    />
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                            Markdown is supported
                        </span>
                        <Button type="submit" size="sm">
                            Send
                        </Button>
                    </div>
                </form>
            </PopoverContent>
        </Popover>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'align',
        title: 'Alignment',
        description: 'align positions the panel along the edge of its trigger.',
        render: () => (
            <div className="flex flex-wrap gap-3">
                {alignments.map((align) => (
                    <Popover key={align}>
                        <PopoverTrigger
                            render={
                                <Button
                                    variant="outline"
                                    className="capitalize"
                                />
                            }
                        >
                            {align}
                        </PopoverTrigger>
                        <PopoverContent align={align} className="w-56">
                            Aligned to the {align} of the button. It flips or
                            shifts when it would leave the screen.
                        </PopoverContent>
                    </Popover>
                ))}
            </div>
        ),
    },
    {
        name: 'info',
        title: 'Contextual help',
        description:
            'Opens on hover too, for mouse users who only need a peek.',
        render: () => (
            <div className="flex items-center gap-1 text-sm font-medium">
                Token coverage
                <Popover>
                    <PopoverTrigger
                        openOnHover
                        render={
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label="About token coverage"
                            />
                        }
                    >
                        <InfoIcon />
                    </PopoverTrigger>
                    <PopoverContent side="right" className="w-64">
                        <PopoverHeader>
                            <PopoverTitle>Token coverage</PopoverTitle>
                            <PopoverDescription>
                                Share of declarations that read a token instead
                                of a fixed value.
                            </PopoverDescription>
                        </PopoverHeader>
                    </PopoverContent>
                </Popover>
            </div>
        ),
    },
    {
        name: 'feedback',
        title: 'Form',
        description: 'Controlled: submitting closes the popover.',
        render: () => <FeedbackPopover />,
    },
    {
        name: 'settings',
        title: 'Settings',
        render: () => (
            <Popover>
                <PopoverTrigger render={<Button variant="outline" />}>
                    <Settings2Icon data-icon="inline-start" />
                    View
                </PopoverTrigger>
                <PopoverContent className="w-64">
                    <PopoverTitle>Preview options</PopoverTitle>
                    <div className="grid gap-3">
                        {['Show grid', 'Show token names', 'Reduce motion'].map(
                            (label, index) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between"
                                >
                                    <Label
                                        htmlFor={`popover-demo-option-${index}`}
                                        className="font-normal"
                                    >
                                        {label}
                                    </Label>
                                    <Switch
                                        id={`popover-demo-option-${index}`}
                                        size="sm"
                                        defaultChecked={index === 0}
                                    />
                                </div>
                            ),
                        )}
                    </div>
                </PopoverContent>
            </Popover>
        ),
    },
    {
        name: 'notifications',
        title: 'Notifications',
        description: 'Drop the padding when the content brings its own rows.',
        render: () => (
            <div className="flex gap-2">
                <Popover>
                    <PopoverTrigger
                        render={
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="Notifications, 2 unread"
                            />
                        }
                    >
                        <BellIcon />
                    </PopoverTrigger>
                    <PopoverContent
                        align="start"
                        className="w-80 gap-0 overflow-hidden p-0"
                    >
                        <div className="flex items-center justify-between border-b py-2 pr-2 pl-4">
                            <PopoverTitle>Notifications</PopoverTitle>
                            <Button variant="ghost" size="xs">
                                Mark all read
                            </Button>
                        </div>
                        <ul className="divide-y">
                            {notifications.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center gap-3 px-4 py-3"
                                >
                                    <span
                                        data-unread={item.unread}
                                        className="size-1.5 shrink-0 rounded-full data-[unread=true]:bg-primary"
                                    />
                                    <span className="flex-1">{item.text}</span>
                                    <span className="text-xs text-muted-foreground">
                                        {item.time}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </PopoverContent>
                </Popover>
                <Popover>
                    <PopoverTrigger render={<Button />}>
                        <Share2Icon data-icon="inline-start" />
                        Share
                    </PopoverTrigger>
                    <PopoverContent align="start">
                        <PopoverHeader>
                            <PopoverTitle>Share this preview</PopoverTitle>
                            <PopoverDescription>
                                Anyone with the link can view it.
                            </PopoverDescription>
                        </PopoverHeader>
                        <div className="flex gap-2">
                            <Input
                                readOnly
                                aria-label="Preview link"
                                className="font-mono"
                                defaultValue="forge.example/p/7fk2"
                            />
                            <Button variant="outline">Copy</Button>
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
        ),
    },
];
