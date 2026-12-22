import { Link, usePage } from '@inertiajs/react';
import {
    EyeIcon,
    HardDriveIcon,
    MoonIcon,
    PanelLeftIcon,
    PencilLineIcon,
    SearchIcon,
    SunIcon,
} from 'lucide-react';

import { Breadcrumbs } from '@/components/shell/breadcrumbs';
import { PresetSwitcher } from '@/components/shell/preset-switcher';
import { useHotkey } from '@/hooks/use-hotkey';
import { useStore } from '@/hooks/use-store';
import { useTheme } from '@/hooks/use-theme';
import { toggleMode } from '@/lib/theme';
import { tokenEditsStore } from '@/lib/token-edits';
import { urls } from '@/lib/urls';
import { Button, buttonVariants } from '@/registry/base/ui/button';
import { Kbd } from '@/registry/base/ui/kbd';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/registry/base/ui/tooltip';

/** Shortcut back to the explorer while unsaved edits are live on the page. */
function PendingEditsLink() {
    const edits = Object.values(useStore(tokenEditsStore));

    if (edits.length === 0) {
        return null;
    }

    const { token } = edits[0];

    return (
        <Link
            href={urls.tokens(token.registry, token.name)}
            className={buttonVariants({ variant: 'ghost', size: 'xs' })}
        >
            <PencilLineIcon className="text-warning" data-icon="inline-start" />
            {edits.length} unsaved
        </Link>
    );
}

function AccessIndicator({ canWrite }: { canWrite: boolean }) {
    const Icon = canWrite ? HardDriveIcon : EyeIcon;

    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <span
                        tabIndex={0}
                        className="flex h-6 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                }
            >
                <Icon className="size-3.5" />
                {canWrite ? 'Local' : 'Read-only'}
            </TooltipTrigger>
            <TooltipContent side="bottom">
                {canWrite
                    ? 'Running locally. Edits are written to the source files.'
                    : 'Served outside the local environment. Edits stay in this browser.'}
            </TooltipContent>
        </Tooltip>
    );
}

function ModeToggle() {
    const { mode } = useTheme();
    const label =
        mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

    useHotkey('d', toggleMode);

    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={label}
                        onClick={toggleMode}
                    />
                }
            >
                {mode === 'dark' ? <SunIcon /> : <MoonIcon />}
            </TooltipTrigger>
            <TooltipContent side="bottom">
                {label} <Kbd>D</Kbd>
            </TooltipContent>
        </Tooltip>
    );
}

interface TopBarProps {
    onToggleSidebar: () => void;
    onOpenPalette: () => void;
}

export function TopBar({ onToggleSidebar, onOpenPalette }: TopBarProps) {
    const { app } = usePage().props;

    return (
        <header className="flex h-10 shrink-0 items-center gap-2 border-b border-border bg-sidebar px-2">
            <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Toggle sidebar"
                title="Toggle sidebar (Ctrl/⌘ B)"
                onClick={onToggleSidebar}
            >
                <PanelLeftIcon />
            </Button>
            <Link
                href={urls.home()}
                className="shrink-0 rounded-sm text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
                {app.name}
            </Link>
            <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
            <Breadcrumbs />
            <div className="ml-auto flex shrink-0 items-center gap-1">
                <PendingEditsLink />
                <button
                    type="button"
                    onClick={onOpenPalette}
                    className="flex h-6 w-48 items-center gap-2 rounded-md border border-input bg-background px-2 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    <SearchIcon className="size-3.5" />
                    Jump to…
                    <Kbd className="ml-auto h-4 bg-transparent">⌘K</Kbd>
                </button>
                <PresetSwitcher />
                <AccessIndicator canWrite={app.canWrite} />
                <ModeToggle />
            </div>
        </header>
    );
}
