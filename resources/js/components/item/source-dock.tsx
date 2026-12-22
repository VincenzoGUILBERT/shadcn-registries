import { CodeView, languageOf } from '@/components/common/code-view';
import { PanelTab, PanelTabsList } from '@/components/common/panel-tabs';
import { InstallPanel } from '@/components/item/install-panel';
import { Tabs, TabsContent } from '@/registry/base/ui/tabs';
import type { ItemDetail, RegistrySummary } from '@/types/registry';

const INSTALL = 'install';

/** Bottom dock: one tab per source file, then installation. */
export function SourceDock({
    registry,
    item,
}: {
    registry: RegistrySummary;
    item: ItemDetail;
}) {
    const files = [
        ...item.files.map(({ path, content }) => ({ path, content })),
        ...(item.demoSource === null
            ? []
            : [
                  {
                      path: `demos/${item.name}.tsx`,
                      content: item.demoSource,
                  },
              ]),
    ];

    return (
        <Tabs defaultValue={files[0]?.path ?? INSTALL} className="h-full gap-0">
            <PanelTabsList className="scrollbar-none overflow-x-auto">
                {files.map(({ path }) => (
                    <PanelTab key={path} value={path} className="font-mono">
                        {path}
                    </PanelTab>
                ))}
                <PanelTab value={INSTALL}>Install</PanelTab>
            </PanelTabsList>
            <TabsContent value={INSTALL} className="min-h-0">
                <InstallPanel registry={registry} item={item} />
            </TabsContent>
            {files.map(({ path, content }) => (
                <TabsContent key={path} value={path} className="min-h-0">
                    <CodeView
                        code={content}
                        language={languageOf(path)}
                        lineNumbers
                        docked
                    />
                </TabsContent>
            ))}
        </Tabs>
    );
}
