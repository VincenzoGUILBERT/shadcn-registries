import { MonitorIcon, SmartphoneIcon } from 'lucide-react';

import { useIsMobile } from '@/registry/base/hooks/use-mobile';
import { Badge } from '@/registry/base/ui/badge';
import { Button } from '@/registry/base/ui/button';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemMedia,
    ItemTitle,
} from '@/registry/base/ui/item';
import type { DemoExample } from '@/types/registry';

export default function Demo() {
    const isMobile = useIsMobile();

    return (
        <Item variant="outline" className="max-w-sm">
            <ItemMedia variant="icon">
                {isMobile ? <SmartphoneIcon /> : <MonitorIcon />}
            </ItemMedia>
            <ItemContent>
                <ItemTitle>
                    {isMobile ? 'Narrow viewport' : 'Wide viewport'}
                </ItemTitle>
                <ItemDescription>
                    Change the canvas width to see it follow.
                </ItemDescription>
            </ItemContent>
            <ItemActions>
                <Badge variant="outline" className="font-mono">
                    {String(isMobile)}
                </Badge>
            </ItemActions>
        </Item>
    );
}

function CheckoutBar() {
    const isMobile = useIsMobile();

    return (
        <div className="flex w-full max-w-md items-center justify-between gap-3">
            {!isMobile && (
                <span className="text-sm text-muted-foreground">
                    3 items, delivered on Thursday
                </span>
            )}
            <Button className={isMobile ? 'w-full' : undefined}>
                {isMobile ? 'Pay' : 'Continue to payment'}
            </Button>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'content',
        title: 'Different content',
        description:
            'For what a responsive class cannot express, such as another label.',
        render: () => <CheckoutBar />,
    },
];
