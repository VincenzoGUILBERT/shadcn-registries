import { ChevronDownIcon, FolderIcon, HomeIcon, SlashIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import {
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/registry/base/ui/breadcrumb';
import { Button } from '@/registry/base/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/registry/base/ui/dropdown-menu';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    separator?: 'chevron' | 'slash' | 'dot';
    page?: string;
    collapsed?: boolean;
}

const separators: Record<string, ReactNode> = {
    chevron: undefined,
    slash: <SlashIcon className="-rotate-12" />,
    dot: <span aria-hidden>&middot;</span>,
};

export default function Demo(props: Record<string, unknown>) {
    const { separator = 'chevron', page, collapsed } = props as PlaygroundProps;
    const divider = separators[separator];

    return (
        <Breadcrumb>
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="#registries">
                        Registries
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>{divider}</BreadcrumbSeparator>
                {collapsed ? (
                    <BreadcrumbItem>
                        <BreadcrumbEllipsis />
                    </BreadcrumbItem>
                ) : (
                    <>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="#base">Base</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator>{divider}</BreadcrumbSeparator>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="#actions">
                                Actions
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                    </>
                )}
                <BreadcrumbSeparator>{divider}</BreadcrumbSeparator>
                <BreadcrumbItem>
                    <BreadcrumbPage>{page}</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'separators',
        title: 'Separators',
        description: 'Pass any icon or character as the separator child.',
        render: () => (
            <div className="grid gap-4">
                {['chevron', 'slash', 'dot'].map((name) => (
                    <Breadcrumb key={name}>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="#docs">
                                    Docs
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator>
                                {separators[name]}
                            </BreadcrumbSeparator>
                            <BreadcrumbItem>
                                <BreadcrumbLink href="#theming">
                                    Theming
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator>
                                {separators[name]}
                            </BreadcrumbSeparator>
                            <BreadcrumbItem>
                                <BreadcrumbPage>Presets</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                ))}
            </div>
        ),
    },
    {
        name: 'with-icons',
        title: 'With icons',
        render: () => (
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="#home" aria-label="Home">
                            <HomeIcon className="size-4" />
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink
                            href="#invoices"
                            className="inline-flex items-center gap-1.5"
                        >
                            <FolderIcon className="size-4" />
                            Invoices
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>March</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
        ),
    },
    {
        name: 'collapsed-menu',
        title: 'Collapsed levels',
        description: 'The ellipsis opens a menu with the hidden levels.',
        render: () => (
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="#workspace">Acme</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label="Show hidden levels"
                                    />
                                }
                            >
                                <BreadcrumbEllipsis />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuItem>Projects</DropdownMenuItem>
                                <DropdownMenuItem>Website</DropdownMenuItem>
                                <DropdownMenuItem>Pages</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="#blog">Blog</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Launch week</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
        ),
    },
    {
        name: 'switcher',
        title: 'Sibling switcher',
        description: 'A level can be a menu that jumps to its siblings.',
        render: () => (
            <header className="flex w-full max-w-lg items-center justify-between rounded-lg border px-4 py-2">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="#acme">Acme</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator>
                            {separators.slash}
                        </BreadcrumbSeparator>
                        <BreadcrumbItem>
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="font-normal text-foreground"
                                        />
                                    }
                                >
                                    Production
                                    <ChevronDownIcon data-icon="inline-end" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start">
                                    <DropdownMenuItem>
                                        Production
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>Staging</DropdownMenuItem>
                                    <DropdownMenuItem>
                                        Development
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <Button size="sm" variant="outline">
                    Deploy
                </Button>
            </header>
        ),
    },
];
