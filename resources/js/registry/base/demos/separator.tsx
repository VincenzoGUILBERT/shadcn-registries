import { BoldIcon, ItalicIcon, LinkIcon, UnderlineIcon } from 'lucide-react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import { Separator } from '@/registry/base/ui/separator';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { orientation } = props as {
        orientation?: 'horizontal' | 'vertical';
    };

    return orientation === 'vertical' ? (
        <div className="flex h-5 items-center gap-4 text-sm">
            <span>Overview</span>
            <Separator orientation="vertical" />
            <span>Tokens</span>
            <Separator orientation="vertical" />
            <span>Source</span>
        </div>
    ) : (
        <div className="grid w-full max-w-sm gap-4 text-sm">
            <p className="font-medium">Registry Forge</p>
            <Separator />
            <p className="text-muted-foreground">
                Author, browse and serve reusable component registries.
            </p>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'toolbar',
        title: 'In a toolbar',
        description: 'A vertical separator stretches to the height of its row.',
        render: () => (
            <div className="flex w-fit items-center gap-1 rounded-lg border p-1">
                <Button variant="ghost" size="icon-sm" aria-label="Bold">
                    <BoldIcon />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Italic">
                    <ItalicIcon />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Underline">
                    <UnderlineIcon />
                </Button>
                <Separator orientation="vertical" className="mx-1" />
                <Button variant="ghost" size="icon-sm" aria-label="Add a link">
                    <LinkIcon />
                </Button>
            </div>
        ),
    },
    {
        name: 'labelled',
        title: 'With a label',
        description: 'Two rules around a word, between sign-in methods.',
        render: () => (
            <div className="grid w-full max-w-xs gap-4">
                <Button variant="outline">Continue with single sign-on</Button>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <Separator className="flex-1" />
                    or
                    <Separator className="flex-1" />
                </div>
                <Button>Continue with email</Button>
            </div>
        ),
    },
    {
        name: 'metadata',
        title: 'Metadata row',
        render: () => (
            <div className="grid gap-1">
                <p className="font-medium">Move the sidebar to tokens</p>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span>#482</span>
                    <Separator orientation="vertical" />
                    <span>Opened by Grace Hopper</span>
                    <Separator orientation="vertical" />
                    <span>7 comments</span>
                </div>
            </div>
        ),
    },
    {
        name: 'summary',
        title: 'Order summary',
        description: 'Sets the total apart from the lines above it.',
        render: () => (
            <Card size="sm" className="w-full max-w-xs">
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-between text-muted-foreground">
                        <span>Team plan, 8 seats</span>
                        <span className="tabular-nums">$96.00</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                        <span>Tax</span>
                        <span className="tabular-nums">$19.20</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-medium">
                        <span>Total</span>
                        <span className="tabular-nums">$115.20</span>
                    </div>
                </CardContent>
            </Card>
        ),
    },
];
