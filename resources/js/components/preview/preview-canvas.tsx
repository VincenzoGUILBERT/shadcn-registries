import { cn } from 'cn';
import {
    GripIcon,
    MonitorIcon,
    SmartphoneIcon,
    TabletIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { PanelTab, PanelTabsList } from '@/components/common/panel-tabs';
import {
    DemoBoundary,
    DemoFrame,
    ExampleView,
} from '@/components/preview/demo-frame';
import { usePersistedState } from '@/hooks/use-persisted-state';
import { Tabs, TabsContent } from '@/registry/base/ui/tabs';
import { Toggle } from '@/registry/base/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/registry/base/ui/toggle-group';
import type { DemoExample } from '@/types/registry';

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
}

function ExampleGallery({ examples }: { examples: DemoExample[] }) {
    return (
        <div className="grid w-full gap-px self-start bg-border">
            {examples.map(({ name, title, description, render }) => (
                <section key={name} className="grid bg-background">
                    <header className="flex items-baseline gap-2 px-3 pt-2 text-xs">
                        <h3 className="font-medium">{title}</h3>
                        {description && (
                            <p className="text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </header>
                    <div className="flex min-h-24 min-w-0 flex-wrap items-center justify-center gap-3 overflow-x-auto p-6">
                        <DemoBoundary>
                            <ExampleView render={render} />
                        </DemoBoundary>
                    </div>
                </section>
            ))}
        </div>
    );
}

export function PreviewCanvas({ registry, item, values }: PreviewCanvasProps) {
    const [viewport, setViewport] = usePersistedState<Viewport>(
        'forge:viewport',
        'full',
    );
    const [dots, setDots] = usePersistedState('forge:dots', true);
    const width = viewports.find((entry) => entry.value === viewport);

    return (
        <Tabs defaultValue="playground" className="h-full gap-0">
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
            {(['playground', 'examples'] as const).map((tab) => (
                <TabsContent
                    key={tab}
                    value={tab}
                    className={cn(
                        'min-h-0 scrollbar-thin overflow-auto',
                        dots && 'canvas-dots',
                    )}
                >
                    {/* `contain-layout` keeps `position: fixed` demos inside. */}
                    <div
                        className={cn(
                            'mx-auto flex min-h-full items-center justify-center contain-layout',
                            viewport !== 'full' &&
                                'border-x border-dashed border-border bg-background',
                            width?.className,
                        )}
                    >
                        <DemoFrame registry={registry} item={item}>
                            {({ default: Demo, examples = [] }) =>
                                tab === 'playground' ? (
                                    <div className="flex w-full min-w-0 items-center justify-center p-8">
                                        <Demo {...values} />
                                    </div>
                                ) : examples.length > 0 ? (
                                    <ExampleGallery examples={examples} />
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        This demo exports no example.
                                    </p>
                                )
                            }
                        </DemoFrame>
                    </div>
                </TabsContent>
            ))}
        </Tabs>
    );
}
