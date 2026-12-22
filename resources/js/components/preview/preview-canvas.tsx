import { cn } from 'cn';
import {
    GripIcon,
    MonitorIcon,
    SmartphoneIcon,
    TabletIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';

import { PanelTab, PanelTabsList } from '@/components/common/panel-tabs';
import { PreviewDocument } from '@/components/preview/preview-document';
import { usePersistedState } from '@/hooks/use-persisted-state';
import { Tabs, TabsContent } from '@/registry/base/ui/tabs';
import { Toggle } from '@/registry/base/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/registry/base/ui/toggle-group';
import type { PreviewState } from '@/lib/preview';

type Viewport = 'mobile' | 'tablet' | 'full';

const viewports: {
    value: Viewport;
    label: string;
    icon: LucideIcon;
    className: string;
}[] = [
    {
        value: 'mobile',
        label: 'Phone width',
        icon: SmartphoneIcon,
        className: 'max-w-sm',
    },
    {
        value: 'tablet',
        label: 'Tablet width',
        icon: TabletIcon,
        className: 'max-w-3xl',
    },
    {
        value: 'full',
        label: 'Full width',
        icon: MonitorIcon,
        className: 'max-w-none',
    },
];

interface PreviewCanvasProps {
    registry: string;
    item: string;
    values: Record<string, unknown>;
    /** Tokens missing from the app stylesheet: those of a draft. */
    css?: string;
}

export function PreviewCanvas({
    registry,
    item,
    values,
    css = '',
}: PreviewCanvasProps) {
    const [tab, setTab] = useState<PreviewState['tab']>('playground');
    const [viewport, setViewport] = usePersistedState<Viewport>(
        'forge:viewport',
        'full',
    );
    const [dots, setDots] = usePersistedState('forge:dots', true);
    const width = viewports.find((entry) => entry.value === viewport);

    return (
        <Tabs
            value={tab}
            onValueChange={(next) => setTab(next as PreviewState['tab'])}
            className="h-full gap-0"
        >
            <div className="flex h-9 shrink-0 items-center border-b border-border pr-2">
                <PanelTabsList className="w-auto border-b-0">
                    <PanelTab value="playground">Playground</PanelTab>
                    <PanelTab value="examples">Examples</PanelTab>
                </PanelTabsList>
                <div className="ml-auto flex items-center gap-1">
                    <Toggle
                        size="sm"
                        pressed={dots}
                        onPressedChange={(pressed) => setDots(pressed)}
                        aria-label="Dotted background"
                        title="Dotted background"
                        className="h-6 min-w-6 px-1.5"
                    >
                        <GripIcon className="size-3.5" />
                    </Toggle>
                    <span aria-hidden className="mx-1 h-4 w-px bg-border" />
                    <ToggleGroup
                        size="sm"
                        spacing={1}
                        value={[viewport]}
                        aria-label="Canvas width"
                        onValueChange={([next]: string[]) => {
                            if (next) {
                                setViewport(next as Viewport);
                            }
                        }}
                    >
                        {viewports.map(({ value, label, icon: Icon }) => (
                            <ToggleGroupItem
                                key={value}
                                value={value}
                                aria-label={label}
                                title={label}
                                className="h-6 min-w-6 px-1.5"
                            >
                                <Icon className="size-3.5" />
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
            </div>
            {/* One panel for both tabs, so that the document is not reloaded. */}
            <TabsContent
                value={tab}
                className="flex min-h-0 justify-center bg-muted-subtle"
            >
                <PreviewDocument
                    registry={registry}
                    item={item}
                    values={values}
                    css={css}
                    tab={tab}
                    dots={dots}
                    className={cn(
                        'size-full',
                        viewport !== 'full' &&
                            'border-x border-dashed border-border',
                        width?.className,
                    )}
                />
            </TabsContent>
        </Tabs>
    );
}
