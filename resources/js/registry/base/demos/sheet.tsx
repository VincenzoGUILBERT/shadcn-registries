import { FilterIcon, MenuIcon, ShoppingBagIcon } from 'lucide-react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/registry/base/ui/sheet';
import type { DemoExample } from '@/types/registry';

type Side = 'top' | 'right' | 'bottom' | 'left';

interface PlaygroundProps {
    side?: Side;
    title?: string;
    description?: string;
    showCloseButton?: boolean;
    footer?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { side, title, description, showCloseButton, footer } =
        props as PlaygroundProps;

    return (
        <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
                Open sheet
            </SheetTrigger>
            <SheetContent side={side} showCloseButton={showCloseButton}>
                <SheetHeader>
                    <SheetTitle>{title}</SheetTitle>
                    <SheetDescription>{description}</SheetDescription>
                </SheetHeader>
                <div className="grid gap-4 px-4">
                    <div className="grid gap-2">
                        <Label htmlFor="sheet-demo-name">Name</Label>
                        <Input
                            id="sheet-demo-name"
                            defaultValue="Ada Lovelace"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="sheet-demo-handle">Handle</Label>
                        <Input id="sheet-demo-handle" defaultValue="@ada" />
                    </div>
                </div>
                {footer && (
                    <SheetFooter>
                        <SheetClose render={<Button />}>
                            Save changes
                        </SheetClose>
                        <SheetClose render={<Button variant="outline" />}>
                            Cancel
                        </SheetClose>
                    </SheetFooter>
                )}
            </SheetContent>
        </Sheet>
    );
}

const sides: { side: Side; label: string }[] = [
    { side: 'top', label: 'Top' },
    { side: 'right', label: 'Right' },
    { side: 'bottom', label: 'Bottom' },
    { side: 'left', label: 'Left' },
];

const cart = [
    { name: 'Linen notebook', detail: 'A5, dotted', price: '€14.00' },
    { name: 'Brass ballpoint', detail: 'Black ink', price: '€32.00' },
    { name: 'Desk mat', detail: 'Wool felt, grey', price: '€45.00' },
];

const destinations = [
    { label: 'Overview', current: true },
    { label: 'Registries', count: 4 },
    { label: 'Tokens', count: 184 },
    { label: 'Drafts', count: 2 },
    { label: 'Settings' },
];

const releases = Array.from({ length: 14 }, (_, index) => ({
    version: `1.${14 - index}.0`,
    summary:
        index % 3 === 0
            ? 'New presets and a tighter spacing scale.'
            : 'Fixes for focus rings and dark mode contrast.',
}));

export const examples: DemoExample[] = [
    {
        name: 'sides',
        title: 'Sides',
        description:
            'Left and right fill the height; top and bottom follow their content.',
        render: () => (
            <div className="flex flex-wrap gap-3">
                {sides.map(({ side, label }) => (
                    <Sheet key={side}>
                        <SheetTrigger render={<Button variant="outline" />}>
                            {label}
                        </SheetTrigger>
                        <SheetContent side={side}>
                            <SheetHeader>
                                <SheetTitle>Keyboard shortcuts</SheetTitle>
                                <SheetDescription>
                                    Press ? anywhere to open this panel.
                                </SheetDescription>
                            </SheetHeader>
                            <p className="px-4 pb-4 text-muted-foreground">
                                Use the arrow keys to move between components
                                and Enter to open one.
                            </p>
                        </SheetContent>
                    </Sheet>
                ))}
            </div>
        ),
    },
    {
        name: 'cart',
        title: 'Cart',
        description: 'The footer sticks to the bottom through mt-auto.',
        render: () => (
            <Sheet>
                <SheetTrigger render={<Button />}>
                    <ShoppingBagIcon data-icon="inline-start" />
                    Cart (3)
                </SheetTrigger>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>Your cart</SheetTitle>
                        <SheetDescription>
                            Free shipping from €80.
                        </SheetDescription>
                    </SheetHeader>
                    <ul className="grid divide-y border-y px-4">
                        {cart.map((line) => (
                            <li
                                key={line.name}
                                className="flex items-center gap-3 py-3"
                            >
                                <span className="size-12 rounded-md bg-linear-to-br from-muted to-chart-1" />
                                <span className="grid flex-1 gap-0.5">
                                    <span className="font-medium">
                                        {line.name}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {line.detail}
                                    </span>
                                </span>
                                <span className="tabular-nums">
                                    {line.price}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <SheetFooter>
                        <div className="flex justify-between py-2 font-medium">
                            <span>Total</span>
                            <span className="tabular-nums">€91.00</span>
                        </div>
                        <SheetClose render={<Button />}>Check out</SheetClose>
                        <SheetClose render={<Button variant="ghost" />}>
                            Keep shopping
                        </SheetClose>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        ),
    },
    {
        name: 'navigation',
        title: 'Mobile navigation',
        render: () => (
            <Sheet>
                <SheetTrigger
                    render={
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label="Open navigation"
                        />
                    }
                >
                    <MenuIcon />
                </SheetTrigger>
                <SheetContent side="left">
                    <SheetHeader>
                        <SheetTitle>Registry Forge</SheetTitle>
                        <SheetDescription>acme-inc workspace</SheetDescription>
                    </SheetHeader>
                    <nav className="grid gap-1 px-2" aria-label="Main">
                        {destinations.map((item) => (
                            <SheetClose
                                key={item.label}
                                nativeButton={false}
                                render={<a href="#navigation" />}
                                aria-current={item.current ? 'page' : undefined}
                                className="flex items-center justify-between rounded-md px-2 py-2 font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
                            >
                                {item.label}
                                {item.count && (
                                    <Badge variant="secondary">
                                        {item.count}
                                    </Badge>
                                )}
                            </SheetClose>
                        ))}
                    </nav>
                </SheetContent>
            </Sheet>
        ),
    },
    {
        name: 'scrollable',
        title: 'Scrollable content',
        description: 'Give the body flex-1 and overflow; the header stays put.',
        render: () => (
            <Sheet>
                <SheetTrigger render={<Button variant="secondary" />}>
                    Release notes
                </SheetTrigger>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>Release notes</SheetTitle>
                        <SheetDescription>
                            Everything shipped this year.
                        </SheetDescription>
                    </SheetHeader>
                    <ol className="grid flex-1 content-start gap-5 overflow-y-auto border-t p-4">
                        {releases.map((release) => (
                            <li key={release.version} className="grid gap-1">
                                <span className="font-mono text-xs text-muted-foreground">
                                    {release.version}
                                </span>
                                {release.summary}
                            </li>
                        ))}
                    </ol>
                </SheetContent>
            </Sheet>
        ),
    },
    {
        name: 'filters',
        title: 'Bottom filters',
        description: 'A short form that keeps the results in view.',
        render: () => (
            <Sheet>
                <SheetTrigger render={<Button variant="outline" />}>
                    <FilterIcon data-icon="inline-start" />
                    Filters
                </SheetTrigger>
                <SheetContent side="bottom">
                    <SheetHeader>
                        <SheetTitle>Filter invoices</SheetTitle>
                        <SheetDescription>
                            128 invoices match right now.
                        </SheetDescription>
                    </SheetHeader>
                    <div className="grid gap-4 px-4 sm:grid-cols-3">
                        <div className="grid gap-2">
                            <Label htmlFor="sheet-demo-customer">
                                Customer
                            </Label>
                            <Input
                                id="sheet-demo-customer"
                                placeholder="Any customer"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="sheet-demo-from">From</Label>
                            <Input
                                id="sheet-demo-from"
                                type="date"
                                defaultValue="2026-01-01"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="sheet-demo-to">To</Label>
                            <Input
                                id="sheet-demo-to"
                                type="date"
                                defaultValue="2026-03-31"
                            />
                        </div>
                    </div>
                    <SheetFooter className="sm:flex-row sm:justify-end">
                        <SheetClose render={<Button variant="outline" />}>
                            Reset
                        </SheetClose>
                        <SheetClose render={<Button />}>
                            Show invoices
                        </SheetClose>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        ),
    },
];
