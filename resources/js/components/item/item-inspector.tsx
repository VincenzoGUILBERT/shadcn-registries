import { CircleCheckIcon } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import { PanelTab, PanelTabsList } from '@/components/common/panel-tabs';
import {
    IgnoredViolations,
    ViolationList,
} from '@/components/common/violation-list';
import { ItemTokens } from '@/components/item/item-tokens';
import { PropsPanel } from '@/components/item/props-panel';
import type { ControlValues } from '@/components/item/props-panel';
import { Tabs, TabsContent } from '@/registry/base/ui/tabs';
import type { ItemDetail, RegistrySummary } from '@/types/registry';

interface ItemInspectorProps {
    registry: RegistrySummary;
    item: ItemDetail;
    values: ControlValues;
    onValuesChange: (values: ControlValues) => void;
}

export function ItemInspector({
    registry,
    item,
    values,
    onValuesChange,
}: ItemInspectorProps) {
    const { violations, ignored } = item.lintReport;

    return (
        <Tabs
            defaultValue={item.controls.length > 0 ? 'props' : 'tokens'}
            className="h-full gap-0"
        >
            <PanelTabsList>
                <PanelTab value="props">Props</PanelTab>
                <PanelTab value="tokens" count={item.tokens.length}>
                    Tokens
                </PanelTab>
                <PanelTab value="lint" count={violations.length || undefined}>
                    Lint
                </PanelTab>
            </PanelTabsList>
            <TabsContent value="props" className="min-h-0">
                <PropsPanel
                    controls={item.controls}
                    values={values}
                    onChange={onValuesChange}
                />
            </TabsContent>
            <TabsContent value="tokens" className="min-h-0">
                <ItemTokens item={item} registry={registry} />
            </TabsContent>
            <TabsContent
                value="lint"
                className="min-h-0 scrollbar-thin overflow-y-auto"
            >
                {violations.length > 0 ? (
                    <ViolationList violations={violations} />
                ) : (
                    <EmptyState
                        icon={CircleCheckIcon}
                        title="Every value goes through a token"
                        description="The linter found nothing hard-coded in this item or its demo."
                    />
                )}
                <IgnoredViolations violations={ignored} />
            </TabsContent>
        </Tabs>
    );
}
