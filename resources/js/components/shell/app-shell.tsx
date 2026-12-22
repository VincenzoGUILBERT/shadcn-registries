import type { ReactNode } from 'react';
import { useState } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';

import { CommandPalette } from '@/components/shell/command-palette';
import { SidebarContent } from '@/components/shell/sidebar-content';
import { TopBar } from '@/components/shell/top-bar';
import { useHotkey } from '@/hooks/use-hotkey';
import { useMediaQuery } from '@/hooks/use-media-query';
import { usePersistedState } from '@/hooks/use-persisted-state';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/registry/base/ui/resizable';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/registry/base/ui/sheet';
import { Toaster } from '@/registry/base/ui/toast';
import { TooltipProvider } from '@/registry/base/ui/tooltip';

const WITH_SIDEBAR = ['sidebar', 'main'];
const WITHOUT_SIDEBAR = ['main'];

/** Persistent layout of every page. */
export function AppShell({ children }: { children: ReactNode }) {
    const isWide = useMediaQuery('(width >= 64rem)');
    const [sidebarOpen, setSidebarOpen] = usePersistedState(
        'forge:sidebar',
        true,
    );
    const [sheetOpen, setSheetOpen] = useState(false);
    const [paletteOpen, setPaletteOpen] = useState(false);
    const isDocked = isWide && sidebarOpen;
    const layout = useDefaultLayout({
        id: 'forge:shell',
        panelIds: isDocked ? WITH_SIDEBAR : WITHOUT_SIDEBAR,
        onlySaveAfterUserInteractions: true,
    });

    const toggleSidebar = () => {
        if (isWide) {
            setSidebarOpen(!sidebarOpen);
        } else {
            setSheetOpen(!sheetOpen);
        }
    };

    useHotkey('k', () => setPaletteOpen(!paletteOpen), { mod: true });
    useHotkey('b', toggleSidebar, { mod: true });

    return (
        <Toaster>
            <TooltipProvider delay={400}>
                <div className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
                    <TopBar
                        onToggleSidebar={toggleSidebar}
                        onOpenPalette={() => setPaletteOpen(true)}
                    />
                    <ResizablePanelGroup
                        className="min-h-0 flex-1"
                        defaultLayout={layout.defaultLayout}
                        onLayoutChanged={layout.onLayoutChanged}
                    >
                        {isDocked && (
                            <>
                                <ResizablePanel
                                    id="sidebar"
                                    defaultSize="17%"
                                    minSize="12%"
                                    maxSize="28%"
                                    groupResizeBehavior="preserve-pixel-size"
                                >
                                    <SidebarContent />
                                </ResizablePanel>
                                <ResizableHandle />
                            </>
                        )}
                        <ResizablePanel id="main" minSize="40%">
                            <main className="h-full min-w-0">{children}</main>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </div>
                <Sheet
                    open={sheetOpen && !isWide}
                    onOpenChange={(open) => setSheetOpen(open)}
                >
                    <SheetContent
                        side="left"
                        className="gap-0 p-0 data-[side=left]:w-72"
                        showCloseButton={false}
                    >
                        <SheetHeader className="sr-only">
                            <SheetTitle>Navigation</SheetTitle>
                            <SheetDescription>
                                Registries, categories and components
                            </SheetDescription>
                        </SheetHeader>
                        <SidebarContent
                            onNavigate={() => setSheetOpen(false)}
                        />
                    </SheetContent>
                </Sheet>
                <CommandPalette
                    open={paletteOpen}
                    onOpenChange={setPaletteOpen}
                />
            </TooltipProvider>
        </Toaster>
    );
}
