import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useState } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';

import { CopyLine } from '@/components/common/copy-button';
import { LintStatus } from '@/components/common/lint-status';
import { ItemInspector } from '@/components/item/item-inspector';
import { defaultValues } from '@/components/item/props-panel';
import { SourceDock } from '@/components/item/source-dock';
import { PreviewCanvas } from '@/components/preview/preview-canvas';
import { useHotkey } from '@/hooks/use-hotkey';
import { urls } from '@/lib/urls';
import { Button, buttonVariants } from '@/registry/base/ui/button';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/registry/base/ui/resizable';
import type { ItemDetail, RegistrySummary } from '@/types/registry';

interface ItemPageProps {
    registry: RegistrySummary;
    item: ItemDetail;
}

function NeighbourLink({
    registry,
    neighbour,
    direction,
}: {
    registry: string;
    neighbour: ItemDetail['next'];
    direction: 'previous' | 'next';
}) {
    const isNext = direction === 'next';
    const Icon = isNext ? ChevronRightIcon : ChevronLeftIcon;
    const href = neighbour && urls.item(registry, neighbour.name);

    useHotkey(isNext ? 'j' : 'k', () => {
        if (href) {
            router.visit(href);
        }
    });

    if (!neighbour || !href) {
        return (
            <Button
                variant="ghost"
                size="icon-xs"
                disabled
                aria-label={`No ${direction} component`}
            >
                <Icon />
            </Button>
        );
    }

    const label = `${isNext ? 'Next' : 'Previous'}: ${neighbour.title}`;

    return (
        <Link
            href={href}
            aria-label={label}
            title={`${label} (${isNext ? 'J' : 'K'})`}
            className={buttonVariants({ variant: 'ghost', size: 'icon-xs' })}
        >
            <Icon />
        </Link>
    );
}

function Workbench({ registry, item }: ItemPageProps) {
    const [values, setValues] = useState(() => defaultValues(item.controls));
    const columns = useDefaultLayout({ id: 'forge:item-columns' });
    const rows = useDefaultLayout({ id: 'forge:item-rows' });

    return (
        <ResizablePanelGroup
            className="min-h-0 flex-1"
            defaultLayout={columns.defaultLayout}
            onLayoutChanged={columns.onLayoutChanged}
        >
            <ResizablePanel id="stage" defaultSize="70%" minSize="40%">
                <ResizablePanelGroup
                    orientation="vertical"
                    defaultLayout={rows.defaultLayout}
                    onLayoutChanged={rows.onLayoutChanged}
                >
                    <ResizablePanel
                        id="canvas"
                        defaultSize="62%"
                        minSize="20%"
                        style={{ overflow: 'hidden' }}
                    >
                        <PreviewCanvas
                            registry={registry.name}
                            item={item.name}
                            values={values}
                        />
                    </ResizablePanel>
                    <ResizableHandle />
                    <ResizablePanel
                        id="dock"
                        defaultSize="38%"
                        minSize="15%"
                        style={{ overflow: 'hidden' }}
                    >
                        <SourceDock registry={registry} item={item} />
                    </ResizablePanel>
                </ResizablePanelGroup>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel
                id="inspector"
                defaultSize="30%"
                minSize="20%"
                style={{ overflow: 'hidden' }}
            >
                <ItemInspector
                    registry={registry}
                    item={item}
                    values={values}
                    onValuesChange={setValues}
                />
            </ResizablePanel>
        </ResizablePanelGroup>
    );
}

export default function ItemShow({ registry, item }: ItemPageProps) {
    return (
        <>
            <Head title={item.title} />
            <div className="flex h-full flex-col">
                <header className="flex h-11 shrink-0 items-center gap-3 border-b border-border px-3">
                    <h1 className="shrink-0 text-sm font-semibold">
                        {item.title}
                    </h1>
                    <p
                        className="min-w-0 flex-1 truncate text-xs text-muted-foreground"
                        title={item.description}
                    >
                        {item.description}
                    </p>
                    <LintStatus lint={item.lint} />
                    <CopyLine
                        value={item.installCommand}
                        label="Install command"
                        className="hidden w-80 xl:flex"
                    />
                    <div className="flex shrink-0">
                        <NeighbourLink
                            registry={registry.name}
                            neighbour={item.previous}
                            direction="previous"
                        />
                        <NeighbourLink
                            registry={registry.name}
                            neighbour={item.next}
                            direction="next"
                        />
                    </div>
                </header>
                <Workbench
                    key={`${registry.name}/${item.name}`}
                    registry={registry}
                    item={item}
                />
            </div>
        </>
    );
}
