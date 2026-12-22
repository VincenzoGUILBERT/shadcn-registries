import { Link } from '@inertiajs/react';
import { ExternalLinkIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { CodeView } from '@/components/common/code-view';
import { CopyLine } from '@/components/common/copy-button';
import { componentsJsonSnippet, parseNamespaced, urls } from '@/lib/urls';
import type { ItemDetail, RegistrySummary } from '@/types/registry';

function Block({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="grid min-w-0 content-start gap-2">
            <h3 className="text-xs font-medium">{title}</h3>
            {children}
        </section>
    );
}

const chip =
    'inline-flex h-5 items-center rounded-sm bg-muted px-1.5 font-mono text-xs';

/** Token bundles and themes have no page of their own. */
function hrefOf(reference: string): string | null {
    const parsed = parseNamespaced(reference);

    if (!parsed) {
        return null;
    }

    return parsed.item === 'tokens' || parsed.item.startsWith('theme-')
        ? urls.tokens(parsed.registry)
        : urls.item(parsed.registry, parsed.item);
}

export function InstallPanel({
    registry,
    item,
}: {
    registry: RegistrySummary;
    item: ItemDetail;
}) {
    return (
        <div className="grid h-full scrollbar-thin content-start gap-x-6 gap-y-4 overflow-y-auto p-3 xl:grid-cols-2">
            <div className="grid min-w-0 content-start gap-4">
                <Block title="Add to a project">
                    <CopyLine
                        value={item.installCommand}
                        label="Install command"
                    />
                </Block>
                <Block title="npm packages">
                    {item.dependencies.length > 0 ? (
                        <ul className="flex flex-wrap gap-1">
                            {item.dependencies.map((dependency) => (
                                <li key={dependency} className={chip}>
                                    {dependency}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-xs text-muted-foreground">None.</p>
                    )}
                </Block>
                <Block title="Registry items it pulls in">
                    <ul className="flex flex-wrap gap-1">
                        {item.registryDependencies.map((reference) => {
                            const href = hrefOf(reference);

                            return (
                                <li key={reference}>
                                    {href ? (
                                        <Link
                                            href={href}
                                            className={`${chip} outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-1 focus-visible:ring-ring`}
                                        >
                                            {reference}
                                        </Link>
                                    ) : (
                                        <span className={chip}>
                                            {reference}
                                        </span>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </Block>
            </div>
            <Block
                title={`${registry.requires.length > 0 ? 'Namespaces' : 'Namespace'}, once per project, in components.json`}
            >
                <CodeView
                    code={componentsJsonSnippet([
                        ...registry.requires,
                        registry,
                    ])}
                    language="json"
                />
                <a
                    href={item.jsonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-fit items-center gap-1.5 rounded-sm text-xs underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    Open the raw item JSON
                    <ExternalLinkIcon className="size-3" />
                </a>
            </Block>
        </div>
    );
}
