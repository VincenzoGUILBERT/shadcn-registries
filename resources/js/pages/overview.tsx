import { Head, Link, usePage } from '@inertiajs/react';
import { FolderPlusIcon } from 'lucide-react';

import { CodeView } from '@/components/common/code-view';
import { CopyLine } from '@/components/common/copy-button';
import { EmptyState } from '@/components/common/empty-state';
import { LintStatus } from '@/components/common/lint-status';
import { PresetSpecimen } from '@/components/tokens/preset-specimen';
import { TierMark } from '@/components/tokens/tier-mark';
import { useTheme } from '@/hooks/use-theme';
import { setPreset } from '@/lib/theme';
import { tiers } from '@/lib/tokens';
import { componentsJsonSnippet, urls } from '@/lib/urls';
import { buttonVariants } from '@/registry/base/ui/button';
import type { Preset, RegistrySummary } from '@/types/registry';

function PresetButton({
    registry,
    preset,
    isActive,
}: {
    registry: string;
    /** Null stands for the registry's own tokens. */
    preset: Preset | null;
    isActive: boolean;
}) {
    return (
        <button
            type="button"
            aria-pressed={isActive}
            title={preset?.description ?? undefined}
            onClick={() => setPreset(preset?.name ?? null)}
            className="group/preset grid w-36 gap-1.5 rounded-lg text-left text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
            <PresetSpecimen registry={registry} preset={preset} />
            <span className="flex items-center gap-1.5 text-muted-foreground group-hover/preset:text-foreground group-aria-pressed/preset:text-foreground">
                <span
                    aria-hidden
                    className="size-1.5 rounded-full border border-current group-aria-pressed/preset:bg-current"
                />
                {preset?.title ?? 'Default'}
            </span>
        </button>
    );
}

/** Every component of a registry, one click away. */
function ComponentIndex({ registry }: { registry: string }) {
    const items =
        usePage().props.nav.find(({ name }) => name === registry)?.items ?? [];
    const categories = Object.entries(
        Object.groupBy(items, (item) => item.category),
    ).sort(([a], [b]) => a.localeCompare(b));

    return (
        <dl className="grid gap-y-2 text-xs">
            {categories.map(([category, entries = []]) => (
                <div key={category} className="flex gap-3">
                    <dt className="w-28 shrink-0 text-muted-foreground first-letter:uppercase">
                        {category.replace('-', ' ')}
                    </dt>
                    <dd className="flex min-w-0 flex-1 flex-wrap gap-x-3 gap-y-1">
                        {entries.map((item) => (
                            <Link
                                key={item.name}
                                href={urls.item(registry, item.name)}
                                className="rounded-sm font-mono underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                            >
                                {item.name}
                            </Link>
                        ))}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

function RegistryEntry({ registry }: { registry: RegistrySummary }) {
    const { preset: active } = useTheme();
    const isKnown = registry.presets.some((preset) => preset.name === active);

    return (
        <article className="grid gap-5 border-b border-border p-5">
            <header className="flex items-start gap-6">
                <div className="min-w-0 flex-1">
                    <h2 className="font-mono text-2xl font-medium tracking-tight">
                        <Link
                            href={urls.registry(registry.name)}
                            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                            {registry.namespace}
                        </Link>
                    </h2>
                    <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                        {registry.description}
                    </p>
                    {registry.extends.length > 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                            Extends{' '}
                            {registry.extends.map((name) => (
                                <Link
                                    key={name}
                                    href={urls.registry(name)}
                                    className="font-mono text-foreground underline-offset-4 hover:underline"
                                >
                                    @{name}
                                </Link>
                            ))}
                        </p>
                    )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <Link
                        href={urls.registry(registry.name)}
                        className={buttonVariants({ size: 'xs' })}
                    >
                        Browse {registry.itemCount} components
                    </Link>
                    <Link
                        href={urls.tokens(registry.name)}
                        className={buttonVariants({
                            variant: 'outline',
                            size: 'xs',
                        })}
                    >
                        Explore tokens
                    </Link>
                </div>
            </header>
            <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                {tiers.map(({ tier, title, hint }) => (
                    <div
                        key={tier}
                        className="flex items-center gap-2"
                        title={hint}
                    >
                        <dt className="flex items-center gap-2 text-muted-foreground">
                            <TierMark tier={tier} />
                            {title}
                        </dt>
                        <dd className="font-mono tabular-nums">
                            {registry.tokenCounts[tier]}
                        </dd>
                    </div>
                ))}
                <div className="ml-auto">
                    <dt className="sr-only">Lint</dt>
                    <dd>
                        <Link
                            href={urls.lint({ registry: registry.name })}
                            className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                            <LintStatus lint={registry.lint} />
                        </Link>
                    </dd>
                </div>
            </dl>
            {registry.presets.length > 0 && (
                <div
                    role="group"
                    aria-label="Theme presets"
                    className="flex flex-wrap gap-3"
                >
                    <PresetButton
                        registry={registry.name}
                        preset={null}
                        isActive={!isKnown}
                    />
                    {registry.presets.map((preset) => (
                        <PresetButton
                            key={preset.name}
                            registry={registry.name}
                            preset={preset}
                            isActive={preset.name === active}
                        />
                    ))}
                </div>
            )}
            <ComponentIndex registry={registry.name} />
        </article>
    );
}

function ConsumeGuide({ registries }: { registries: RegistrySummary[] }) {
    const { namespace } = registries[0];

    return (
        <aside
            aria-labelledby="consume-title"
            className="grid content-start gap-5 border-border p-5 max-xl:border-t xl:w-96 xl:shrink-0 xl:border-l"
        >
            <h2 id="consume-title" className="text-sm font-semibold">
                Use them in a project
            </h2>
            <ol className="grid list-inside list-decimal gap-5 text-xs marker:text-muted-foreground">
                <li className="min-w-0">
                    Register the namespaces in{' '}
                    <code className="font-mono">components.json</code>.
                    <div className="mt-2">
                        <CodeView
                            code={componentsJsonSnippet(registries)}
                            language="json"
                        />
                    </div>
                </li>
                <li className="min-w-0">
                    Bring in the tokens, and a theme if you want one.
                    <CopyLine
                        value={`npx shadcn@latest add ${namespace}/tokens`}
                        label="Tokens command"
                        className="mt-2"
                    />
                </li>
                <li className="min-w-0">
                    Add components. Their dependencies follow.
                    <CopyLine
                        value={`npx shadcn@latest add ${namespace}/button`}
                        label="Component command"
                        className="mt-2"
                    />
                </li>
            </ol>
        </aside>
    );
}

export default function Overview({
    registries,
}: {
    registries: RegistrySummary[];
}) {
    if (registries.length === 0) {
        return (
            <div className="flex h-full">
                <Head title="Registries" />
                <EmptyState
                    icon={FolderPlusIcon}
                    title="No registry yet"
                    description="Create one from the command line. It appears here as soon as its manifest exists."
                >
                    <CopyLine
                        value="php artisan registry:make base"
                        label="Command"
                    />
                </EmptyState>
            </div>
        );
    }

    return (
        <div className="flex h-full scrollbar-thin overflow-y-auto max-xl:flex-col">
            <Head title="Registries" />
            <h1 className="sr-only">Registries</h1>
            <div className="min-w-0 flex-1">
                {registries.map((registry) => (
                    <RegistryEntry key={registry.name} registry={registry} />
                ))}
            </div>
            <ConsumeGuide registries={registries} />
        </div>
    );
}
