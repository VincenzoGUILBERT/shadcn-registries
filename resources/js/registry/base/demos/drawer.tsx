import { MapPinIcon, MinusIcon, PlusIcon, StarIcon } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/registry/base/ui/drawer';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import type { DemoExample } from '@/types/registry';

type Direction = 'down' | 'up' | 'left' | 'right';

interface PlaygroundProps {
    swipeDirection?: Direction;
    title?: string;
    description?: string;
    showSwipeHandle?: boolean;
    modal?: boolean;
}

function GoalStepper() {
    const [goal, setGoal] = useState(350);

    return (
        <div className="mx-auto flex w-full max-w-xs items-center justify-between gap-4 p-4">
            <Button
                variant="outline"
                size="icon-sm"
                aria-label="Decrease goal"
                disabled={goal <= 200}
                onClick={() => setGoal(goal - 10)}
            >
                <MinusIcon />
            </Button>
            <div className="text-center" aria-live="polite">
                <div className="text-5xl font-semibold tracking-tight tabular-nums">
                    {goal}
                </div>
                <div className="text-xs text-muted-foreground">
                    Calories per day
                </div>
            </div>
            <Button
                variant="outline"
                size="icon-sm"
                aria-label="Increase goal"
                disabled={goal >= 500}
                onClick={() => setGoal(goal + 10)}
            >
                <PlusIcon />
            </Button>
        </div>
    );
}

export default function Demo(props: Record<string, unknown>) {
    const { swipeDirection, title, description, showSwipeHandle, modal } =
        props as PlaygroundProps;

    return (
        <Drawer
            key={swipeDirection}
            swipeDirection={swipeDirection}
            showSwipeHandle={showSwipeHandle}
            modal={modal}
        >
            <DrawerTrigger render={<Button variant="outline" />}>
                Open drawer
            </DrawerTrigger>
            <DrawerContent>
                <DrawerHeader>
                    <DrawerTitle>{title}</DrawerTitle>
                    <DrawerDescription>{description}</DrawerDescription>
                </DrawerHeader>
                <GoalStepper />
                <DrawerFooter>
                    <DrawerClose render={<Button />}>Save goal</DrawerClose>
                    <DrawerClose render={<Button variant="outline" />}>
                        Cancel
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

const directions: { direction: Direction; label: string }[] = [
    { direction: 'down', label: 'Bottom' },
    { direction: 'up', label: 'Top' },
    { direction: 'left', label: 'Left' },
    { direction: 'right', label: 'Right' },
];

const cafes = [
    { name: 'Halle Coffee', street: 'Lindenstraße 14', rating: '4.8' },
    { name: 'North Roast', street: 'Torstraße 98', rating: '4.7' },
    { name: 'Paper Cup', street: 'Oderberger Straße 3', rating: '4.6' },
    { name: 'Corner Press', street: 'Kastanienallee 51', rating: '4.5' },
    { name: 'Slow Pour', street: 'Rykestraße 22', rating: '4.5' },
    { name: 'Two Beans', street: 'Zionskirchplatz 7', rating: '4.4' },
    { name: 'Morning Shift', street: 'Schönhauser Allee 180', rating: '4.3' },
    { name: 'Filter House', street: 'Danziger Straße 60', rating: '4.2' },
];

export const examples: DemoExample[] = [
    {
        name: 'directions',
        title: 'Directions',
        description:
            'swipeDirection sets both the edge and the way to dismiss.',
        render: () => (
            <div className="flex flex-wrap gap-3">
                {directions.map(({ direction, label }) => (
                    <Drawer
                        key={direction}
                        swipeDirection={direction}
                        showSwipeHandle
                    >
                        <DrawerTrigger render={<Button variant="outline" />}>
                            {label}
                        </DrawerTrigger>
                        <DrawerContent>
                            <DrawerHeader>
                                <DrawerTitle>Today</DrawerTitle>
                                <DrawerDescription>
                                    Two meetings and one review are left.
                                </DrawerDescription>
                            </DrawerHeader>
                            <ul className="grid gap-3 p-4">
                                <li>14:00 Token naming review</li>
                                <li>15:30 Release sync</li>
                                <li>17:00 Pull request 482</li>
                            </ul>
                        </DrawerContent>
                    </Drawer>
                ))}
            </div>
        ),
    },
    {
        name: 'snap-points',
        title: 'Snap points',
        description: 'Drag the handle between half height and full height.',
        render: () => (
            <Drawer snapPoints={[0.5, 1]} showSwipeHandle>
                <DrawerTrigger render={<Button variant="outline" />}>
                    <MapPinIcon data-icon="inline-start" />
                    Cafés nearby
                </DrawerTrigger>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>Cafés nearby</DrawerTitle>
                        <DrawerDescription>
                            Eight places within a ten minute walk.
                        </DrawerDescription>
                    </DrawerHeader>
                    <ul className="mx-auto grid w-full max-w-md divide-y overflow-y-auto p-4">
                        {cafes.map((cafe) => (
                            <li
                                key={cafe.name}
                                className="flex items-center justify-between gap-4 py-3"
                            >
                                <span className="grid gap-0.5">
                                    <span className="font-medium">
                                        {cafe.name}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {cafe.street}
                                    </span>
                                </span>
                                <Badge variant="secondary">
                                    <StarIcon data-icon="inline-start" />
                                    {cafe.rating}
                                </Badge>
                            </li>
                        ))}
                    </ul>
                </DrawerContent>
            </Drawer>
        ),
    },
    {
        name: 'nested',
        title: 'Nested',
        description:
            'The first drawer steps back while the second one is open.',
        render: () => (
            <Drawer showSwipeHandle>
                <DrawerTrigger render={<Button variant="outline" />}>
                    Shipping options
                </DrawerTrigger>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>Shipping</DrawerTitle>
                        <DrawerDescription>
                            Arrives on Thursday at Lindenstraße 14.
                        </DrawerDescription>
                    </DrawerHeader>
                    <div className="mx-auto grid w-full max-w-md gap-3 p-4">
                        <div className="flex justify-between rounded-lg border p-3">
                            <span>Standard</span>
                            <span className="text-muted-foreground">Free</span>
                        </div>
                        <div className="flex justify-between rounded-lg border p-3">
                            <span>Express</span>
                            <span className="text-muted-foreground">€9.00</span>
                        </div>
                    </div>
                    <DrawerFooter className="mx-auto w-full max-w-md">
                        <Drawer showSwipeHandle>
                            <DrawerTrigger
                                render={<Button variant="outline" />}
                            >
                                Change address
                            </DrawerTrigger>
                            <DrawerContent>
                                <DrawerHeader>
                                    <DrawerTitle>Change address</DrawerTitle>
                                    <DrawerDescription>
                                        Only this order is affected.
                                    </DrawerDescription>
                                </DrawerHeader>
                                <div className="mx-auto grid w-full max-w-md gap-2 p-4">
                                    <Label htmlFor="drawer-demo-street">
                                        Street
                                    </Label>
                                    <Input
                                        id="drawer-demo-street"
                                        defaultValue="Lindenstraße 14"
                                    />
                                </div>
                                <DrawerFooter className="mx-auto w-full max-w-md">
                                    <DrawerClose render={<Button />}>
                                        Use this address
                                    </DrawerClose>
                                </DrawerFooter>
                            </DrawerContent>
                        </Drawer>
                        <DrawerClose render={<Button />}>
                            Continue to payment
                        </DrawerClose>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
        ),
    },
    {
        name: 'non-modal',
        title: 'Side panel',
        description: 'modal={false} leaves the page usable behind the drawer.',
        render: () => (
            <Drawer
                swipeDirection="right"
                modal={false}
                disablePointerDismissal
            >
                <DrawerTrigger render={<Button variant="outline" />}>
                    Inspect layer
                </DrawerTrigger>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>Hero image</DrawerTitle>
                        <DrawerDescription>
                            Swipe right or press Escape to close.
                        </DrawerDescription>
                    </DrawerHeader>
                    <div className="grid gap-4 p-4">
                        <div className="grid gap-2">
                            <Label htmlFor="drawer-demo-alt">
                                Alternative text
                            </Label>
                            <Input
                                id="drawer-demo-alt"
                                defaultValue="Two people at a workbench"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="drawer-demo-opacity">Opacity</Label>
                            <Input
                                id="drawer-demo-opacity"
                                type="number"
                                min={0}
                                max={100}
                                defaultValue={80}
                            />
                        </div>
                    </div>
                    <DrawerFooter>
                        <DrawerClose render={<Button variant="outline" />}>
                            Close
                        </DrawerClose>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
        ),
    },
    {
        name: 'floating',
        title: 'Floating',
        description:
            'Set --drawer-inset and clear --drawer-bleed-background to detach it from the edge.',
        render: () => (
            <Drawer swipeDirection="right">
                <DrawerTrigger render={<Button variant="secondary" />}>
                    What changed
                </DrawerTrigger>
                <DrawerContent className="border [--drawer-bleed-background:transparent] [--drawer-inset:--spacing(3)] data-[swipe-direction=right]:rounded-(--drawer-radius)">
                    <DrawerHeader>
                        <DrawerTitle>What changed in 1.4</DrawerTitle>
                        <DrawerDescription>
                            Released on Tuesday.
                        </DrawerDescription>
                    </DrawerHeader>
                    <ul className="grid list-disc gap-2 p-4 pl-8">
                        <li>Presets can override the radius scale.</li>
                        <li>The palette remembers recent commands.</li>
                        <li>Drafts are linted while you type.</li>
                    </ul>
                    <DrawerFooter>
                        <DrawerClose render={<Button />}>Got it</DrawerClose>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
        ),
    },
];
