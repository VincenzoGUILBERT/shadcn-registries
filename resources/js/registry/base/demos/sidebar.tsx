import {
    BellIcon,
    BoxIcon,
    ChevronRightIcon,
    ChevronsUpDownIcon,
    CodeIcon,
    FileTextIcon,
    HammerIcon,
    HomeIcon,
    InboxIcon,
    LayoutGridIcon,
    MoreHorizontalIcon,
    PaletteIcon,
    PlusIcon,
    SettingsIcon,
    ShieldCheckIcon,
    SparklesIcon,
    UserIcon,
} from 'lucide-react';
import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';

import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/registry/base/ui/collapsible';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/registry/base/ui/dropdown-menu';
import { Separator } from '@/registry/base/ui/separator';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupAction,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInput,
    SidebarInset,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSkeleton,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    SidebarRail,
    SidebarSeparator,
    SidebarTrigger,
} from '@/registry/base/ui/sidebar';
import { Skeleton } from '@/registry/base/ui/skeleton';
import { TooltipProvider } from '@/registry/base/ui/tooltip';
import type { DemoExample } from '@/types/registry';

type SidebarProps = ComponentProps<typeof Sidebar>;

interface PlaygroundProps extends Pick<
    SidebarProps,
    'side' | 'variant' | 'collapsible'
> {
    defaultOpen?: boolean;
}

/** `contain-layout` keeps the fixed sidebar inside the frame. */
function Frame({ children, ...props }: ComponentProps<typeof SidebarProvider>) {
    return (
        <div className="h-120 w-full overflow-hidden rounded-lg border contain-layout">
            <TooltipProvider>
                <SidebarProvider className="h-full min-h-0" {...props}>
                    {children}
                </SidebarProvider>
            </TooltipProvider>
        </div>
    );
}

function Page({
    title,
    side = 'left',
    trigger = true,
    className,
    children,
}: {
    title: string;
    side?: SidebarProps['side'];
    trigger?: boolean;
    className?: string;
    children?: ReactNode;
}) {
    return (
        <SidebarInset className={cn('min-w-0 overflow-hidden', className)}>
            <header
                data-side={side}
                className="flex h-12 shrink-0 items-center gap-2 border-b px-3 data-[side=right]:flex-row-reverse"
            >
                {trigger && (
                    <>
                        <SidebarTrigger />
                        <Separator orientation="vertical" className="my-3.5" />
                    </>
                )}
                <span className="text-sm font-medium">{title}</span>
            </header>
            {children ?? (
                <div className="grid flex-1 content-start gap-4 p-4">
                    <div className="grid grid-cols-3 gap-4">
                        <Skeleton className="h-20 animate-none" />
                        <Skeleton className="h-20 animate-none" />
                        <Skeleton className="h-20 animate-none" />
                    </div>
                    <Skeleton className="h-64 animate-none" />
                </div>
            )}
        </SidebarInset>
    );
}

const platform = [
    { title: 'Overview', icon: HomeIcon },
    { title: 'Inbox', icon: InboxIcon, badge: '12' },
    { title: 'Tokens', icon: PaletteIcon },
    { title: 'Lint report', icon: ShieldCheckIcon },
];

const components = {
    title: 'Components',
    icon: LayoutGridIcon,
    children: ['Actions', 'Forms', 'Overlays'],
};

function AppSidebar(props: SidebarProps) {
    const [active, setActive] = useState('Overview');

    return (
        <Sidebar {...props} className="h-full">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={<SidebarMenuButton size="lg" />}
                            >
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                    <HammerIcon />
                                </span>
                                <span className="grid flex-1 leading-tight">
                                    <span className="truncate font-medium">
                                        Registry Forge
                                    </span>
                                    <span className="truncate text-xs text-sidebar-foreground/70">
                                        Team plan
                                    </span>
                                </span>
                                <ChevronsUpDownIcon className="ml-auto" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="start"
                                className="min-w-48"
                            >
                                <DropdownMenuItem>
                                    Registry Forge
                                </DropdownMenuItem>
                                <DropdownMenuItem>Acme design</DropdownMenuItem>
                                <DropdownMenuItem>
                                    <PlusIcon />
                                    New workspace
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Platform</SidebarGroupLabel>
                    <SidebarMenu>
                        {platform.map(({ title, icon: Icon, badge }) => (
                            <SidebarMenuItem key={title}>
                                <SidebarMenuButton
                                    tooltip={title}
                                    isActive={active === title}
                                    onClick={() => setActive(title)}
                                >
                                    <Icon />
                                    <span>{title}</span>
                                </SidebarMenuButton>
                                {badge && (
                                    <SidebarMenuBadge>{badge}</SidebarMenuBadge>
                                )}
                            </SidebarMenuItem>
                        ))}
                        <Collapsible
                            defaultOpen
                            render={<SidebarMenuItem />}
                            className="group/collapsible"
                        >
                            <CollapsibleTrigger
                                render={
                                    <SidebarMenuButton
                                        tooltip={components.title}
                                    />
                                }
                            >
                                <components.icon />
                                <span>{components.title}</span>
                                <ChevronRightIcon className="ml-auto transition-transform group-data-open/collapsible:rotate-90" />
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                <SidebarMenuSub>
                                    {components.children.map((title) => (
                                        <SidebarMenuSubItem key={title}>
                                            <SidebarMenuSubButton
                                                isActive={active === title}
                                                render={
                                                    <button
                                                        type="button"
                                                        className="w-full"
                                                    />
                                                }
                                                onClick={() => setActive(title)}
                                            >
                                                <span>{title}</span>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    ))}
                                </SidebarMenuSub>
                            </CollapsibleContent>
                        </Collapsible>
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" tooltip="Ada Lovelace">
                            <Avatar>
                                <AvatarFallback>AL</AvatarFallback>
                            </Avatar>
                            <span className="grid flex-1 leading-tight">
                                <span className="truncate font-medium">
                                    Ada Lovelace
                                </span>
                                <span className="truncate text-xs text-sidebar-foreground/70">
                                    ada@example.com
                                </span>
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            {props.collapsible !== 'none' && <SidebarRail />}
        </Sidebar>
    );
}

export default function Demo(props: Record<string, unknown>) {
    const { side, variant, collapsible, defaultOpen } =
        props as PlaygroundProps;
    const sidebar = (
        <AppSidebar side={side} variant={variant} collapsible={collapsible} />
    );
    const page = (
        <Page
            title="Overview"
            side={side}
            trigger={collapsible !== 'none'}
            className={
                side === 'right' && variant === 'inset'
                    ? 'md:mr-0! md:ml-2!'
                    : undefined
            }
        />
    );

    // `inset` styles the page through a peer selector: the sidebar comes first.
    return (
        <Frame key={String(defaultOpen)} defaultOpen={defaultOpen}>
            {side === 'right' ? (
                <div className="flex w-full min-w-0 flex-row-reverse">
                    {sidebar}
                    {page}
                </div>
            ) : (
                <>
                    {sidebar}
                    {page}
                </>
            )}
        </Frame>
    );
}

const projects = [
    { title: 'Base', icon: BoxIcon },
    { title: 'Liquid glass', icon: SparklesIcon },
    { title: 'Motion', icon: CodeIcon },
];

export const examples: DemoExample[] = [
    {
        name: 'icon',
        title: 'Collapsed to icons',
        description: 'Labels move into tooltips. Use the button to expand it.',
        render: () => (
            <Frame defaultOpen={false}>
                <AppSidebar collapsible="icon" />
                <Page title="Overview" />
            </Frame>
        ),
    },
    {
        name: 'floating',
        title: 'Floating',
        description: 'A rounded panel detached from the edges of the window.',
        render: () => (
            <Frame>
                <AppSidebar variant="floating" collapsible="icon" />
                <Page title="Tokens" />
            </Frame>
        ),
    },
    {
        name: 'inset',
        title: 'Inset',
        description: 'The page becomes the raised surface.',
        render: () => (
            <Frame>
                <AppSidebar variant="inset" />
                <Page title="Lint report" />
            </Frame>
        ),
    },
    {
        name: 'actions',
        title: 'Search, group and row actions',
        description: 'Row menus appear on hover; outline buttons stand out.',
        render: () => (
            <Frame>
                <Sidebar collapsible="none" className="border-r">
                    <SidebarHeader>
                        <SidebarInput
                            type="search"
                            aria-label="Search projects"
                            placeholder="Search projects"
                        />
                    </SidebarHeader>
                    <SidebarContent>
                        <SidebarGroup>
                            <SidebarGroupLabel>Registries</SidebarGroupLabel>
                            <SidebarGroupAction aria-label="Add a registry">
                                <PlusIcon />
                            </SidebarGroupAction>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {projects.map(
                                        ({ title, icon: Icon }, index) => (
                                            <SidebarMenuItem key={title}>
                                                <SidebarMenuButton
                                                    isActive={index === 0}
                                                >
                                                    <Icon />
                                                    <span>{title}</span>
                                                </SidebarMenuButton>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        render={
                                                            <SidebarMenuAction
                                                                showOnHover={
                                                                    index > 0
                                                                }
                                                                aria-label={`Actions for ${title}`}
                                                            />
                                                        }
                                                    >
                                                        <MoreHorizontalIcon />
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent
                                                        side="right"
                                                        align="start"
                                                    >
                                                        <DropdownMenuItem>
                                                            Rename
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem variant="destructive">
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </SidebarMenuItem>
                                        ),
                                    )}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                        <SidebarSeparator className="data-horizontal:w-auto" />
                        <SidebarGroup>
                            <SidebarGroupLabel>Drafts</SidebarGroupLabel>
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    <SidebarMenuButton size="sm">
                                        <FileTextIcon />
                                        <span>Command bar</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton size="sm" disabled>
                                        <FileTextIcon />
                                        <span>Date range (locked)</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroup>
                    </SidebarContent>
                    <SidebarFooter>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton variant="outline">
                                    <SparklesIcon />
                                    <span>Generate a component</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarFooter>
                </Sidebar>
                <Page title="Base" trigger={false} />
            </Frame>
        ),
    },
    {
        name: 'loading',
        title: 'Loading',
        description: 'SidebarMenuSkeleton keeps the rhythm of the real menu.',
        render: () => (
            <Frame>
                <Sidebar collapsible="none" className="border-r">
                    <SidebarContent>
                        <SidebarGroup>
                            <SidebarGroupLabel>Registries</SidebarGroupLabel>
                            <SidebarMenu aria-busy>
                                {Array.from({ length: 6 }, (_, index) => (
                                    <SidebarMenuItem key={index}>
                                        <SidebarMenuSkeleton showIcon />
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>
                    </SidebarContent>
                </Sidebar>
                <Page title="Loading" trigger={false} />
            </Frame>
        ),
    },
    {
        name: 'settings',
        title: 'Settings on the right',
        description: 'side="right", narrower through --sidebar-width.',
        render: () => (
            <Frame
                style={
                    {
                        '--sidebar-width': 'calc(var(--spacing) * 48)',
                    } as ComponentProps<'div'>['style']
                }
            >
                <Page title="Profile" side="right" />
                <Sidebar side="right" className="h-full">
                    <SidebarContent>
                        <SidebarGroup>
                            <SidebarGroupLabel>Settings</SidebarGroupLabel>
                            <SidebarMenu>
                                {[
                                    { title: 'Profile', icon: UserIcon },
                                    { title: 'Notifications', icon: BellIcon },
                                    {
                                        title: 'Preferences',
                                        icon: SettingsIcon,
                                    },
                                ].map(({ title, icon: Icon }, index) => (
                                    <SidebarMenuItem key={title}>
                                        <SidebarMenuButton
                                            isActive={index === 0}
                                        >
                                            <Icon />
                                            <span>{title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>
                    </SidebarContent>
                </Sidebar>
            </Frame>
        ),
    },
];
