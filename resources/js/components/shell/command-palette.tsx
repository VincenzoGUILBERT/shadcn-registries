import { router, usePage } from '@inertiajs/react';
import {
    BoxIcon,
    ListChecksIcon,
    PackageIcon,
    PaletteIcon,
    SparklesIcon,
    SunMoonIcon,
    SwatchBookIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { TierMark } from '@/components/tokens/tier-mark';
import { setPreset, toggleMode } from '@/lib/theme';
import { loadTokenIndex } from '@/lib/token-index';
import type { TokenIndexEntry } from '@/lib/token-index';
import { urls } from '@/lib/urls';
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandShortcut,
} from '@/registry/base/ui/command';

interface CommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

/** Tokens only join the results past this length: there are hundreds. */
const TOKEN_QUERY_LENGTH = 2;
const TOKEN_LIMIT = 40;

/**
 * Plain word matching. The default fuzzy search is too loose for identifiers:
 * `--ring` would find `string-input` before the token itself.
 */
function score(value: string, search: string, keywords: string[] = []) {
    const haystack = [value, ...keywords].join(' ').toLowerCase();
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);

    if (!words.every((word) => haystack.includes(word))) {
        return 0;
    }

    const name = value.split(/[\s/]/).at(-1)?.replace(/^--/, '') ?? '';
    const last = words.at(-1)?.replace(/^--/, '') ?? '';

    if (name === last) {
        return 1;
    }

    return name.startsWith(last) ? 0.8 : 0.5;
}

function PaletteContent({ onRun }: { onRun: (action: () => void) => void }) {
    const { app, nav } = usePage().props;
    const [query, setQuery] = useState('');
    const [tokens, setTokens] = useState<TokenIndexEntry[]>([]);

    useEffect(() => {
        let cancelled = false;

        void loadTokenIndex().then((index) => {
            if (!cancelled) {
                setTokens(index);
            }
        });

        return () => {
            cancelled = true;
        };
    }, []);

    const presets = nav.flatMap((registry) =>
        registry.presets.map((preset) => ({
            ...preset,
            registry: registry.name,
        })),
    );
    const visit = (href: string) => onRun(() => router.visit(href));
    const needle = query.trim().toLowerCase().replace(/^--/, '');
    const tokenResults =
        needle.length >= TOKEN_QUERY_LENGTH
            ? tokens
                  .filter((token) => token.name.includes(needle))
                  .slice(0, TOKEN_LIMIT)
            : [];

    return (
        <Command loop filter={score}>
            <CommandInput
                placeholder="Jump to a component, token or action"
                value={query}
                onValueChange={setQuery}
            />
            <CommandList className="max-h-96">
                <CommandEmpty>Nothing matches “{query}”.</CommandEmpty>
                {nav.map((registry) => (
                    <CommandGroup
                        key={registry.name}
                        heading={registry.namespace}
                    >
                        <CommandItem
                            value={`${registry.namespace} registry`}
                            onSelect={() => visit(urls.registry(registry.name))}
                        >
                            <PackageIcon />
                            All components
                            <CommandShortcut className="tracking-normal tabular-nums">
                                {registry.itemCount}
                            </CommandShortcut>
                        </CommandItem>
                        <CommandItem
                            value={`${registry.namespace} tokens`}
                            onSelect={() => visit(urls.tokens(registry.name))}
                        >
                            <SwatchBookIcon />
                            Token explorer
                        </CommandItem>
                        {registry.items.map((item) => (
                            <CommandItem
                                key={item.name}
                                value={`${registry.namespace}/${item.name}`}
                                keywords={[item.title, item.category]}
                                onSelect={() =>
                                    visit(urls.item(registry.name, item.name))
                                }
                            >
                                <BoxIcon />
                                {item.title}
                                <CommandShortcut className="tracking-normal">
                                    {item.category}
                                </CommandShortcut>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                ))}
                {tokenResults.length > 0 && (
                    <CommandGroup heading="Tokens">
                        {tokenResults.map((token) => (
                            <CommandItem
                                key={`${token.registry}/${token.name}`}
                                value={`token ${token.registry} --${token.name}`}
                                className="font-mono text-xs"
                                onSelect={() =>
                                    visit(
                                        urls.tokens(token.registry, token.name),
                                    )
                                }
                            >
                                <TierMark tier={token.tier} />
                                --{token.name}
                                <CommandShortcut className="tracking-normal">
                                    @{token.registry}
                                </CommandShortcut>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                )}
                <CommandGroup heading="Actions">
                    <CommandItem
                        value="toggle light dark mode theme"
                        onSelect={() => onRun(toggleMode)}
                    >
                        <SunMoonIcon />
                        Toggle light and dark
                        <CommandShortcut>D</CommandShortcut>
                    </CommandItem>
                    <CommandItem
                        value="lint report"
                        onSelect={() => visit(urls.lint())}
                    >
                        <ListChecksIcon />
                        Open lint report
                    </CommandItem>
                    {app.canWrite && (
                        <CommandItem
                            value="ai studio generate"
                            onSelect={() => visit(urls.studio())}
                        >
                            <SparklesIcon />
                            Open AI Studio
                        </CommandItem>
                    )}
                    <CommandItem
                        value="preset default"
                        onSelect={() => onRun(() => setPreset(null))}
                    >
                        <PaletteIcon />
                        Use the default preset
                    </CommandItem>
                    {presets.map(({ registry, name, title }) => (
                        <CommandItem
                            key={`${registry}/${name}`}
                            value={`preset ${registry} ${title}`}
                            onSelect={() => onRun(() => setPreset(name))}
                        >
                            <PaletteIcon />
                            Use the {title} preset
                        </CommandItem>
                    ))}
                </CommandGroup>
            </CommandList>
        </Command>
    );
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
    return (
        <CommandDialog
            open={open}
            onOpenChange={(next) => onOpenChange(next)}
            title="Command palette"
            description="Jump to a registry, component or token, or run an action."
            className="sm:max-w-xl"
        >
            <PaletteContent
                onRun={(action) => {
                    onOpenChange(false);
                    action();
                }}
            />
        </CommandDialog>
    );
}
