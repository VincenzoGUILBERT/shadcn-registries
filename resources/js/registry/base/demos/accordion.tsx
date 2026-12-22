import { CreditCardIcon, PackageIcon, ShieldCheckIcon } from 'lucide-react';

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/registry/base/ui/accordion';
import { Badge } from '@/registry/base/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    multiple?: boolean;
    disabled?: boolean;
}

const questions = [
    {
        value: 'install',
        title: 'How do I install a component?',
        body: 'Add the registry namespace to components.json, then run the add command. The source file and its tokens land in your project.',
    },
    {
        value: 'update',
        title: 'Can I change a component after installing it?',
        body: 'Yes. The file is yours: edit it like any other. Prefer overriding a token when you only need a different colour or radius.',
    },
    {
        value: 'dark',
        title: 'Do I need separate dark mode styles?',
        body: 'No. Every token carries a light and a dark value, so components switch on their own.',
    },
];

export default function Demo(props: Record<string, unknown>) {
    const { multiple, disabled } = props as PlaygroundProps;

    return (
        <Accordion
            key={String(multiple)}
            multiple={multiple}
            disabled={disabled}
            defaultValue={['install']}
            className="max-w-md"
        >
            {questions.map(({ value, title, body }) => (
                <AccordionItem key={value} value={value}>
                    <AccordionTrigger>{title}</AccordionTrigger>
                    <AccordionContent>
                        <p>{body}</p>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}

const settings = [
    {
        value: 'plan',
        icon: PackageIcon,
        title: 'Plan',
        status: 'Team',
        body: 'Eight of ten seats are in use. The plan renews on 1 March.',
    },
    {
        value: 'billing',
        icon: CreditCardIcon,
        title: 'Billing',
        status: 'Card expiring',
        body: 'The card ending in 4242 expires next month. Update it to keep the workspace active.',
    },
    {
        value: 'security',
        icon: ShieldCheckIcon,
        title: 'Security',
        status: 'Enforced',
        body: 'Two-factor authentication is required for every member.',
    },
];

export const examples: DemoExample[] = [
    {
        name: 'multiple',
        title: 'Several open',
        description: 'With multiple, opening a panel leaves the others alone.',
        render: () => (
            <Accordion
                multiple
                defaultValue={['shipping', 'returns']}
                className="max-w-md"
            >
                <AccordionItem value="shipping">
                    <AccordionTrigger>Shipping</AccordionTrigger>
                    <AccordionContent>
                        Orders placed before noon leave the same day. Delivery
                        takes two to four working days.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="returns">
                    <AccordionTrigger>Returns</AccordionTrigger>
                    <AccordionContent>
                        Send items back within 30 days.{' '}
                        <a href="#returns">Print a return label</a>.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="warranty">
                    <AccordionTrigger>Warranty</AccordionTrigger>
                    <AccordionContent>
                        Two years on parts and labour, from the delivery date.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        ),
    },
    {
        name: 'with-icons',
        title: 'With icons and status',
        description:
            'The trigger is a flex row: anything fits before the chevron.',
        render: () => (
            <Accordion className="max-w-md">
                {settings.map(({ value, icon: Icon, title, status, body }) => (
                    <AccordionItem key={value} value={value}>
                        <AccordionTrigger className="items-center gap-3 hover:no-underline">
                            <Icon className="size-4 text-muted-foreground" />
                            {title}
                            <Badge
                                variant={
                                    value === 'billing'
                                        ? 'destructive'
                                        : 'secondary'
                                }
                            >
                                {status}
                            </Badge>
                        </AccordionTrigger>
                        <AccordionContent className="pl-7 text-muted-foreground">
                            {body}
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled item',
        description: 'One locked section among the others.',
        render: () => (
            <Accordion className="max-w-md">
                <AccordionItem value="profile">
                    <AccordionTrigger>Profile</AccordionTrigger>
                    <AccordionContent>
                        Name, picture and time zone.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="audit" disabled>
                    <AccordionTrigger>
                        Audit log (Enterprise only)
                    </AccordionTrigger>
                    <AccordionContent>
                        Every change made in the workspace.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="api">
                    <AccordionTrigger>API keys</AccordionTrigger>
                    <AccordionContent>
                        Two active keys, last used today.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        ),
    },
    {
        name: 'in-card',
        title: 'In a card',
        description: 'Bordered items turn the list into separate rows.',
        render: () => (
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Release 2.4</CardTitle>
                    <CardDescription>
                        Published on 12 February, 18 changes.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion defaultValue={['added']} className="gap-2">
                        {[
                            {
                                value: 'added',
                                title: 'Added',
                                changes: [
                                    'Preset switcher in the preview toolbar',
                                    'Keyboard navigation in the token table',
                                ],
                            },
                            {
                                value: 'fixed',
                                title: 'Fixed',
                                changes: [
                                    'Sidebar width on small laptops',
                                    'Focus ring clipped inside dialogs',
                                ],
                            },
                        ].map(({ value, title, changes }) => (
                            <AccordionItem
                                key={value}
                                value={value}
                                className="rounded-lg border px-3 not-last:border-b"
                            >
                                <AccordionTrigger className="py-3">
                                    {title}
                                </AccordionTrigger>
                                <AccordionContent>
                                    <ul className="grid list-disc gap-1 pl-4 text-muted-foreground">
                                        {changes.map((change) => (
                                            <li key={change}>{change}</li>
                                        ))}
                                    </ul>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        ),
    },
];
