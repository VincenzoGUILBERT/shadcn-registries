import { Link } from '@inertiajs/react';
import { SwatchBookIcon } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import { TierMark } from '@/components/tokens/tier-mark';
import { TokenChain } from '@/components/tokens/token-chain';
import { TokenGlyph } from '@/components/tokens/token-preview';
import { useComputedVar } from '@/hooks/use-computed-var';
import { useTokenResolver } from '@/hooks/use-token-resolver';
import { valueFor } from '@/lib/tokens';
import { urls } from '@/lib/urls';
import type { ItemDetail, RegistrySummary, Token } from '@/types/registry';

function TokenLink({ token }: { token: Token }) {
    return (
        <Link
            href={urls.tokens(token.registry, token.name)}
            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
            {token.name}
        </Link>
    );
}

/** Row whose swatch and value are read live from the page. */
function UsedTokenRow({ token, fallback }: { token: Token; fallback: string }) {
    const computed = useComputedVar(token.name);

    return (
        <li className="flex h-7 items-center gap-2 px-3 font-mono text-xs">
            <TokenGlyph
                type={token.type}
                css={`var(--${token.name}, ${fallback})`}
            />
            <span className="min-w-0 truncate">
                <TokenLink token={token} />
            </span>
            <span
                className="ml-auto max-w-1/2 truncate text-muted-foreground"
                title={computed || fallback}
            >
                {computed || fallback}
            </span>
        </li>
    );
}

export function ItemTokens({
    item,
    registry,
}: {
    item: ItemDetail;
    registry: RegistrySummary;
}) {
    const { resolver, mode } = useTokenResolver(
        [...item.usedTokens, ...item.tokens],
        registry.presets,
    );
    const semantic = item.usedTokens.filter(
        (token) => token.tier !== 'primitive',
    );

    if (item.tokens.length + semantic.length === 0) {
        return (
            <EmptyState
                icon={SwatchBookIcon}
                title="No tokens"
                description="This item reads no design token."
            />
        );
    }

    return (
        <div className="h-full scrollbar-thin overflow-y-auto">
            {item.tokens.length > 0 && (
                <section>
                    <h3 className="flex h-8 items-center gap-2 px-3 text-xs font-medium">
                        <TierMark tier="component" />
                        Owned by {item.name}
                        <span className="ml-auto text-muted-foreground tabular-nums">
                            {item.tokens.length}
                        </span>
                    </h3>
                    <ul className="divide-y divide-border border-y border-border">
                        {item.tokens.map((token) => (
                            <li key={token.name} className="px-3 py-1.5">
                                <TokenChain
                                    node={resolver.chain(token, mode)}
                                    resolver={resolver}
                                    mode={mode}
                                    renderName={(node) =>
                                        node.token ? (
                                            <TokenLink token={node.token} />
                                        ) : (
                                            node.name
                                        )
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {semantic.length > 0 && (
                <section className="pb-2">
                    <h3 className="flex h-8 items-center gap-2 px-3 text-xs font-medium">
                        <TierMark tier="semantic" />
                        Semantic tokens in play
                        <span className="ml-auto text-muted-foreground tabular-nums">
                            {semantic.length}
                        </span>
                    </h3>
                    <ul>
                        {semantic.map((token) => (
                            <UsedTokenRow
                                key={token.name}
                                token={token}
                                fallback={resolver.resolve(
                                    valueFor(resolver.values(token), mode),
                                    mode,
                                )}
                            />
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
