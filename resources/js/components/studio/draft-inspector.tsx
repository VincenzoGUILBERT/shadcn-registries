import { FileCodeIcon, SwatchBookIcon } from 'lucide-react';

import { CodeView, languageOf } from '@/components/common/code-view';
import { EmptyState } from '@/components/common/empty-state';
import { PanelTab, PanelTabsList } from '@/components/common/panel-tabs';
import { DraftReport, draftProblems } from '@/components/studio/draft-report';
import { TokenChain } from '@/components/tokens/token-chain';
import { useTokenResolver } from '@/hooks/use-token-resolver';
import { Tabs, TabsContent } from '@/registry/base/ui/tabs';
import type { DraftDetail } from '@/types/studio';

function DraftFiles({ files }: Pick<DraftDetail, 'files'>) {
    return (
        <Tabs defaultValue={files[0].path} className="h-full gap-0">
            <PanelTabsList className="scrollbar-none overflow-x-auto">
                {files.map(({ path }) => (
                    <PanelTab key={path} value={path} className="font-mono">
                        {path.split('/')[0]}
                    </PanelTab>
                ))}
            </PanelTabsList>
            {files.map(({ path, content }) => (
                <TabsContent key={path} value={path} className="min-h-0">
                    {content === null ? (
                        <EmptyState
                            icon={FileCodeIcon}
                            title="Not written yet"
                            description={
                                <code className="font-mono">{path}</code>
                            }
                        />
                    ) : (
                        <CodeView
                            code={content}
                            language={languageOf(path)}
                            lineNumbers
                            docked
                        />
                    )}
                </TabsContent>
            ))}
        </Tabs>
    );
}

function DraftTokens({ tokens }: Pick<DraftDetail, 'tokens'>) {
    const { resolver, mode } = useTokenResolver(tokens, []);

    if (tokens.length === 0) {
        return (
            <EmptyState
                icon={SwatchBookIcon}
                title="No component tokens"
                description="This component only uses the tokens of its registry."
            />
        );
    }

    return (
        <ul className="h-full scrollbar-thin divide-y divide-border overflow-y-auto">
            {tokens.map((token) => (
                <li key={token.name} className="px-3 py-1.5">
                    <TokenChain
                        node={resolver.chain(token, mode)}
                        resolver={resolver}
                        mode={mode}
                        renderName={(node) => node.name}
                    />
                    <p className="pl-6 text-xs text-muted-foreground">
                        {token.description}
                    </p>
                </li>
            ))}
        </ul>
    );
}

export function DraftInspector({ draft }: { draft: DraftDetail }) {
    return (
        <Tabs defaultValue="code" className="h-full gap-0">
            <PanelTabsList>
                <PanelTab value="code">Code</PanelTab>
                <PanelTab value="tokens" count={draft.tokens.length}>
                    Tokens
                </PanelTab>
                <PanelTab
                    value="report"
                    count={
                        draft.report ? draftProblems(draft).length : undefined
                    }
                >
                    Report
                </PanelTab>
            </PanelTabsList>
            <TabsContent value="code" className="min-h-0">
                <DraftFiles files={draft.files} />
            </TabsContent>
            <TabsContent value="tokens" className="min-h-0">
                <DraftTokens tokens={draft.tokens} />
            </TabsContent>
            <TabsContent value="report" className="min-h-0">
                <DraftReport draft={draft} />
            </TabsContent>
        </Tabs>
    );
}
