import {
    BookOpenIcon,
    BoxesIcon,
    CircleHelpIcon,
    PaletteIcon,
    TerminalIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';

import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from '@/registry/base/ui/navigation-menu';
import type { DemoExample } from '@/types/registry';

function PanelLink({
    title,
    children,
    icon,
}: {
    title: string;
    children: ReactNode;
    icon?: ReactNode;
}) {
    return (
        <li>
            <NavigationMenuLink
                href="#navigation-menu"
                className="items-start gap-3"
                onClick={(event) => event.preventDefault()}
            >
                {icon}
                <span className="grid gap-1">
                    <span className="leading-none font-medium">{title}</span>
                    <span className="line-clamp-2 text-muted-foreground">
                        {children}
                    </span>
                </span>
            </NavigationMenuLink>
        </li>
    );
}

interface PlaygroundProps {
    align?: 'start' | 'center' | 'end';
    delay?: number;
    closeDelay?: number;
}

export default function Demo(props: Record<string, unknown>) {
    const { align, delay, closeDelay } = props as PlaygroundProps;

    return (
        <NavigationMenu align={align} delay={delay} closeDelay={closeDelay}>
            <NavigationMenuList>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>Components</NavigationMenuTrigger>
                    <NavigationMenuContent>
                        <ul className="grid w-md grid-cols-2 gap-1">
                            <PanelLink title="Dialog">
                                Modal window for short, focused tasks.
                            </PanelLink>
                            <PanelLink title="Popover">
                                Floating panel anchored to a trigger.
                            </PanelLink>
                            <PanelLink title="Tabs">
                                Switch between views in the same place.
                            </PanelLink>
                            <PanelLink title="Toast">
                                Brief message that goes away by itself.
                            </PanelLink>
                        </ul>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
                    <NavigationMenuContent>
                        <ul className="grid w-64 gap-1">
                            <PanelLink title="Theming">
                                Presets, dark mode and overrides.
                            </PanelLink>
                            <PanelLink title="Publishing">
                                Serve a registry to your projects.
                            </PanelLink>
                        </ul>
                    </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuLink
                        href="#pricing"
                        className={navigationMenuTriggerStyle()}
                    >
                        Pricing
                    </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
        </NavigationMenu>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'featured',
        title: 'Featured panel',
        description: 'A large link next to a short list.',
        render: () => (
            <NavigationMenu>
                <NavigationMenuList>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>Product</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <div className="grid w-lg grid-cols-2 gap-2">
                                <NavigationMenuLink
                                    href="#forge"
                                    className="min-h-44 flex-col items-start justify-end bg-linear-to-b from-muted/50 to-muted p-4"
                                >
                                    <BoxesIcon className="size-6" />
                                    <span className="mt-2 font-medium">
                                        Registry Forge
                                    </span>
                                    <span className="text-muted-foreground">
                                        Write components once, install them
                                        everywhere.
                                    </span>
                                </NavigationMenuLink>
                                <ul className="grid content-start gap-1">
                                    <PanelLink title="Token editor">
                                        See every use before you change a value.
                                    </PanelLink>
                                    <PanelLink title="Linter">
                                        Blocks fixed values in review.
                                    </PanelLink>
                                    <PanelLink title="Studio">
                                        Draft a component from a prompt.
                                    </PanelLink>
                                </ul>
                            </div>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <ul className="grid w-72 gap-1">
                                <PanelLink
                                    title="Documentation"
                                    icon={<BookOpenIcon />}
                                >
                                    Install, theme and publish.
                                </PanelLink>
                                <PanelLink
                                    title="Command line"
                                    icon={<TerminalIcon />}
                                >
                                    Every command and its options.
                                </PanelLink>
                                <PanelLink
                                    title="Support"
                                    icon={<CircleHelpIcon />}
                                >
                                    Usually answered within a day.
                                </PanelLink>
                            </ul>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>
        ),
    },
    {
        name: 'links',
        title: 'Links only',
        description: 'active marks the current page.',
        render: () => (
            <NavigationMenu>
                <NavigationMenuList>
                    {['Overview', 'Tokens', 'Presets', 'Releases'].map(
                        (label) => (
                            <NavigationMenuItem key={label}>
                                <NavigationMenuLink
                                    href="#links"
                                    active={label === 'Tokens'}
                                    data-active={label === 'Tokens'}
                                    className={navigationMenuTriggerStyle()}
                                >
                                    {label}
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        ),
                    )}
                </NavigationMenuList>
            </NavigationMenu>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled entry',
        render: () => (
            <NavigationMenu>
                <NavigationMenuList>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>Workspace</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <ul className="grid w-56 gap-1">
                                <PanelLink title="Members">
                                    Invite and manage people.
                                </PanelLink>
                                <PanelLink title="Billing">
                                    Plans and invoices.
                                </PanelLink>
                            </ul>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger
                            disabled
                            className="aria-disabled:opacity-(--disabled-opacity)"
                        >
                            Audit log
                        </NavigationMenuTrigger>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>
        ),
    },
    {
        name: 'site-header',
        title: 'Site header',
        render: () => (
            <header className="flex w-full items-center gap-4 rounded-lg border px-4 py-2">
                <span className="flex items-center gap-2 text-sm font-semibold">
                    <PaletteIcon className="size-4" />
                    Palette
                </span>
                <NavigationMenu>
                    <NavigationMenuList>
                        <NavigationMenuItem>
                            <NavigationMenuTrigger>
                                Solutions
                            </NavigationMenuTrigger>
                            <NavigationMenuContent>
                                <ul className="grid w-64 gap-1">
                                    <PanelLink title="Design teams">
                                        One source for colours and spacing.
                                    </PanelLink>
                                    <PanelLink title="Agencies">
                                        A preset for each client.
                                    </PanelLink>
                                </ul>
                            </NavigationMenuContent>
                        </NavigationMenuItem>
                        <NavigationMenuItem>
                            <NavigationMenuLink
                                href="#customers"
                                className={navigationMenuTriggerStyle()}
                            >
                                Customers
                            </NavigationMenuLink>
                        </NavigationMenuItem>
                    </NavigationMenuList>
                </NavigationMenu>
            </header>
        ),
    },
];
