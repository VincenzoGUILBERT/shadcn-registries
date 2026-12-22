import type { ReactNode } from 'react';

import { TierMark } from '@/components/tokens/tier-mark';
import { TokenGlyph } from '@/components/tokens/token-preview';
import { useComputedVar } from '@/hooks/use-computed-var';
import type { ColorMode } from '@/lib/theme';
import type { ChainNode, TokenResolver } from '@/lib/tokens';

/** Stands in for a token the page was not given: what the browser computes. */
function LiveValue({ name }: { name: string }) {
    const computed = useComputedVar(name);

    return (
        <span
            className="ml-auto truncate font-mono text-muted-foreground"
            title={computed}
        >
            {computed || 'not declared'}
        </span>
    );
}

interface TokenChainProps {
    node: ChainNode;
    resolver: TokenResolver;
    mode: ColorMode;
    /** Renders the clickable name: a button in the explorer, a link elsewhere. */
    renderName: (node: ChainNode) => ReactNode;
}

/**
 * The signature view of the tool: a value followed tier by tier down to the
 * literal it comes from, wired like a schematic.
 */
export function TokenChain({
    node,
    resolver,
    mode,
    renderName,
}: TokenChainProps) {
    const { token, css, children } = node;

    return (
        <div>
            <div className="flex min-h-7 min-w-0 items-center gap-2 text-xs">
                {token ? (
                    <TokenGlyph
                        type={token.type}
                        css={resolver.resolve(css, mode)}
                    />
                ) : (
                    <span
                        aria-hidden
                        className="size-4 shrink-0 rounded-sm border border-dashed border-muted-foreground"
                    />
                )}
                <span className="min-w-0 truncate font-mono">
                    {renderName(node)}
                </span>
                {token ? (
                    <TierMark tier={token.tier} className="ml-auto" />
                ) : (
                    <LiveValue name={node.name} />
                )}
            </div>
            {children.length > 0 ? (
                <ul className="ml-2 border-l border-foreground/25">
                    {children.map((child) => (
                        <li
                            key={child.name}
                            className="relative pl-4 before:absolute before:top-3.5 before:left-0 before:h-px before:w-3 before:bg-foreground/25 last:after:absolute last:after:top-3.5 last:after:bottom-0 last:after:-left-px last:after:w-px last:after:bg-background"
                        >
                            <TokenChain
                                node={child}
                                resolver={resolver}
                                mode={mode}
                                renderName={renderName}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                token && (
                    <p className="pb-1 pl-6 font-mono text-xs break-all text-muted-foreground">
                        {css}
                    </p>
                )
            )}
        </div>
    );
}
