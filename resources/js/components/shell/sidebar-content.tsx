import { Link, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { LayoutListIcon, ListChecksIcon, SparklesIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { RegistryTree } from '@/components/shell/registry-tree';
import { urls } from '@/lib/urls';

interface ToolLink {
    label: string;
    href: string;
    icon: LucideIcon;
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
    const { url, props } = usePage();
    const path = url.split('?')[0];
    const links: ToolLink[] = [
        { label: 'Registries', href: urls.home(), icon: LayoutListIcon },
        { label: 'Lint', href: urls.lint(), icon: ListChecksIcon },
        ...(props.app.canWrite
            ? [{ label: 'AI Studio', href: urls.studio(), icon: SparklesIcon }]
            : []),
    ];

    return (
        <div className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
            <nav
                aria-label="Tool"
                className="border-b border-sidebar-border py-1.5"
            >
                {links.map(({ label, href, icon: Icon }) => {
                    const isActive =
                        href === '/' ? path === '/' : path.startsWith(href);

                    return (
                        <Link
                            key={href}
                            href={href}
                            onClick={onNavigate}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                                'flex h-7 items-center gap-2 px-3 text-xs outline-none hover:bg-sidebar-accent/60 focus-visible:ring-1 focus-visible:ring-sidebar-ring focus-visible:ring-inset',
                                isActive &&
                                    'bg-sidebar-accent text-sidebar-accent-foreground',
                            )}
                        >
                            <Icon className="size-3.5 text-muted-foreground" />
                            {label}
                        </Link>
                    );
                })}
            </nav>
            <RegistryTree onNavigate={onNavigate} />
        </div>
    );
}
