import { PaletteIcon } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import { PresetSpecimen } from '@/components/tokens/preset-specimen';
import { TokenGlyph } from '@/components/tokens/token-preview';
import { setPreset } from '@/lib/theme';
import type { TokenResolver } from '@/lib/tokens';
import { Button } from '@/registry/base/ui/button';
import type { Preset } from '@/types/registry';

interface PresetListProps {
    /** Registry being browsed. */
    registry: string;
    presets: Preset[];
    active: string | null;
    resolver: TokenResolver;
    onSelect: (name: string) => void;
}

function OverrideRow({
    name,
    override,
    resolver,
    onSelect,
}: {
    name: string;
    override: Preset['tokens'][string];
    resolver: TokenResolver;
    onSelect: (name: string) => void;
}) {
    const type = resolver.get(name)?.type ?? 'other';
    const entries = (
        override.value === undefined
            ? [
                  [override.light, 'light'],
                  [override.dark, 'dark'],
              ]
            : [[override.value, 'light']]
    ) as [string | undefined, 'light' | 'dark'][];

    return (
        <li>
            <button
                type="button"
                onClick={() => onSelect(name)}
                className="flex h-6 w-full items-center gap-2 rounded-sm px-1 font-mono text-xs outline-none hover:bg-muted focus-visible:ring-1 focus-visible:ring-ring"
            >
                <span className="min-w-0 flex-1 truncate text-left">
                    {name}
                </span>
                {entries.map(
                    ([css, mode]) =>
                        css !== undefined && (
                            <span
                                key={mode}
                                className="flex items-center gap-1.5"
                                title={`${mode}: ${css}`}
                            >
                                {type === 'color' ? (
                                    <TokenGlyph
                                        type={type}
                                        css={resolver.resolve(css, mode)}
                                    />
                                ) : (
                                    <span className="text-muted-foreground">
                                        {css}
                                    </span>
                                )}
                            </span>
                        ),
                )}
            </button>
        </li>
    );
}

export function PresetList({
    registry,
    presets,
    active,
    resolver,
    onSelect,
}: PresetListProps) {
    if (presets.length === 0) {
        return (
            <EmptyState
                icon={PaletteIcon}
                title="No preset"
                description="Add a JSON file to the registry's themes folder to ship one."
            />
        );
    }

    return (
        <ul className="h-full scrollbar-thin divide-y divide-border overflow-y-auto">
            {presets.map((preset) => {
                const isActive = preset.name === active;
                const overrides = Object.entries(preset.tokens);

                return (
                    <li
                        key={`${preset.registry}/${preset.name}`}
                        className="grid gap-2 p-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-medium">
                                {preset.title}
                                {preset.registry !== registry && (
                                    <span className="ml-1.5 font-mono font-normal text-muted-foreground">
                                        @{preset.registry}
                                    </span>
                                )}
                            </h3>
                            <Button
                                variant={isActive ? 'secondary' : 'outline'}
                                size="xs"
                                aria-pressed={isActive}
                                onClick={() =>
                                    setPreset(isActive ? null : preset.name)
                                }
                            >
                                {isActive ? 'Stop using' : 'Use preset'}
                            </Button>
                        </div>
                        {preset.description && (
                            <p className="text-xs text-muted-foreground">
                                {preset.description}
                            </p>
                        )}
                        <PresetSpecimen preset={preset} />
                        <p className="text-xs text-muted-foreground">
                            Overrides {overrides.length} tokens
                        </p>
                        <ul>
                            {overrides.map(([name, override]) => (
                                <OverrideRow
                                    key={name}
                                    name={name}
                                    override={override}
                                    resolver={resolver}
                                    onSelect={onSelect}
                                />
                            ))}
                        </ul>
                    </li>
                );
            })}
        </ul>
    );
}
