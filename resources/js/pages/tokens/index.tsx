import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useDefaultLayout } from 'react-resizable-panels';

import { FilterInput } from '@/components/common/filter-input';
import { FilterSelect } from '@/components/common/filter-select';
import { PanelTab, PanelTabsList } from '@/components/common/panel-tabs';
import { PendingChanges } from '@/components/tokens/pending-changes';
import { PresetList } from '@/components/tokens/preset-list';
import { TierMark } from '@/components/tokens/tier-mark';
import { TokenDetail } from '@/components/tokens/token-detail';
import { TokenTable } from '@/components/tokens/token-table';
import { useTokenResolver } from '@/hooks/use-token-resolver';
import { tiers } from '@/lib/tokens';
import { queryParam } from '@/lib/urls';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/registry/base/ui/resizable';
import { Tabs, TabsContent } from '@/registry/base/ui/tabs';
import type {
    Preset,
    RegistrySummary,
    Token,
    TokenTier,
} from '@/types/registry';

interface TokensPageProps {
    registry: RegistrySummary;
    tokens: Token[];
    presets: Preset[];
}

type SidePane = 'token' | 'changes' | 'presets';

const unique = <T,>(values: T[]) => [...new Set(values)];

export default function TokensIndex({
    registry,
    tokens,
    presets,
}: TokensPageProps) {
    const { url } = usePage();
    const tierOf = (name: string | null): TokenTier =>
        tokens.find((token) => token.name === name)?.tier ?? 'semantic';
    const requested = queryParam(url, 'token');
    const [seenUrl, setSeenUrl] = useState(url);
    const [selected, setSelected] = useState(requested);
    const [tier, setTier] = useState<TokenTier>(tierOf(requested));
    const [pane, setPane] = useState<SidePane>('token');
    const [filter, setFilter] = useState('');
    const [type, setType] = useState<string | null>(null);
    const [source, setSource] = useState<string | null>(null);
    const { resolver, mode, edits, preset } = useTokenResolver(tokens, presets);
    const layout = useDefaultLayout({ id: 'forge:tokens' });

    const select = (name: string) => {
        setSelected(name);
        setTier(tierOf(name));
        setPane('token');
    };

    // A jump from the palette or an item page lands on the same component.
    if (url !== seenUrl) {
        setSeenUrl(url);

        if (requested) {
            select(requested);
        }
    }

    const query = filter.trim().toLowerCase().replace(/^--/, '');
    const matching = tokens.filter(
        (token) =>
            (!type || token.type === type) &&
            (!source || token.registry === source) &&
            (!query ||
                token.name.includes(query) ||
                (token.description?.toLowerCase().includes(query) ?? false)),
    );
    const sources = unique(tokens.map((token) => token.registry));
    const types = unique(tokens.map((token) => token.type)).sort();
    const editCount = Object.keys(edits).length;

    return (
        <>
            <Head title={`${registry.namespace} tokens`} />
            <Tabs
                value={tier}
                onValueChange={(next: TokenTier) => setTier(next)}
                className="h-full gap-0"
            >
                <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border pr-2">
                    <PanelTabsList className="w-auto border-b-0">
                        {tiers.map((entry) => (
                            <PanelTab
                                key={entry.tier}
                                value={entry.tier}
                                title={entry.hint}
                                count={
                                    matching.filter(
                                        (token) => token.tier === entry.tier,
                                    ).length
                                }
                            >
                                <TierMark tier={entry.tier} />
                                {entry.title}
                            </PanelTab>
                        ))}
                    </PanelTabsList>
                    <FilterInput
                        value={filter}
                        onValueChange={setFilter}
                        label="Filter tokens"
                        className="ml-auto w-56"
                    />
                    <FilterSelect
                        label="Type"
                        allLabel="All types"
                        value={type}
                        options={types}
                        onValueChange={setType}
                    />
                    {sources.length > 1 && (
                        <FilterSelect
                            label="Registry"
                            allLabel="All registries"
                            value={source}
                            options={sources}
                            onValueChange={setSource}
                        />
                    )}
                </div>
                <ResizablePanelGroup
                    className="min-h-0 flex-1"
                    defaultLayout={layout.defaultLayout}
                    onLayoutChanged={layout.onLayoutChanged}
                >
                    <ResizablePanel
                        id="list"
                        defaultSize="66%"
                        minSize="40%"
                        style={{ overflow: 'hidden' }}
                    >
                        {tiers.map((entry) => (
                            <TabsContent
                                key={entry.tier}
                                value={entry.tier}
                                className="h-full"
                            >
                                <TokenTable
                                    tokens={matching.filter(
                                        (token) => token.tier === entry.tier,
                                    )}
                                    resolver={resolver}
                                    mode={mode}
                                    edits={edits}
                                    selected={selected}
                                    onSelect={select}
                                />
                            </TabsContent>
                        ))}
                    </ResizablePanel>
                    <ResizableHandle />
                    <ResizablePanel
                        id="detail"
                        defaultSize="34%"
                        minSize="25%"
                        style={{ overflow: 'hidden' }}
                    >
                        <Tabs
                            value={pane}
                            onValueChange={(next: SidePane) => setPane(next)}
                            className="h-full gap-0"
                        >
                            <PanelTabsList>
                                <PanelTab value="token">Token</PanelTab>
                                <PanelTab
                                    value="changes"
                                    count={editCount || undefined}
                                >
                                    Changes
                                </PanelTab>
                                <PanelTab
                                    value="presets"
                                    count={presets.length}
                                >
                                    Presets
                                </PanelTab>
                            </PanelTabsList>
                            <TabsContent value="token" className="min-h-0">
                                <TokenDetail
                                    token={
                                        (selected && resolver.get(selected)) ||
                                        null
                                    }
                                    tokens={tokens}
                                    resolver={resolver}
                                    mode={mode}
                                    preset={preset}
                                    isEdited={
                                        selected !== null && selected in edits
                                    }
                                    onSelect={select}
                                />
                            </TabsContent>
                            <TabsContent value="changes" className="min-h-0">
                                <PendingChanges
                                    resolver={resolver}
                                    onSelect={select}
                                />
                            </TabsContent>
                            <TabsContent value="presets" className="min-h-0">
                                <PresetList
                                    registry={registry.name}
                                    presets={presets}
                                    active={preset?.name ?? null}
                                    resolver={resolver}
                                    onSelect={select}
                                />
                            </TabsContent>
                        </Tabs>
                    </ResizablePanel>
                </ResizablePanelGroup>
            </Tabs>
        </>
    );
}
