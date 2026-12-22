import { LinkIcon } from 'lucide-react';
import { useState } from 'react';

import { TierMark } from '@/components/tokens/tier-mark';
import { TokenGlyph } from '@/components/tokens/token-preview';
import type { ColorMode } from '@/lib/theme';
import { referenceableTiers } from '@/lib/tokens';
import type { TokenResolver } from '@/lib/tokens';
import { Button } from '@/registry/base/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandShortcut,
} from '@/registry/base/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/registry/base/ui/popover';
import type { Token } from '@/types/registry';

interface ReferencePickerProps {
    token: Token;
    tokens: Token[];
    resolver: TokenResolver;
    mode: ColorMode;
    onPick: (css: string) => void;
}

/** True when `candidate` depends on `name`, which would make a cycle. */
function dependsOn(
    candidate: Token,
    name: string,
    resolver: TokenResolver,
    seen: Set<string> = new Set(),
): boolean {
    if (candidate.name === name) {
        return true;
    }

    if (seen.has(candidate.name)) {
        return false;
    }

    seen.add(candidate.name);

    return candidate.references.some((reference) => {
        const next = resolver.get(reference);

        return next ? dependsOn(next, name, resolver, seen) : false;
    });
}

export function ReferencePicker({
    token,
    tokens,
    resolver,
    mode,
    onPick,
}: ReferencePickerProps) {
    const [open, setOpen] = useState(false);
    const allowed = referenceableTiers(token.tier);
    const candidates = open
        ? tokens.filter(
              (candidate) =>
                  candidate.type === token.type &&
                  allowed.includes(candidate.tier) &&
                  !dependsOn(candidate, token.name, resolver),
          )
        : [];

    return (
        <Popover open={open} onOpenChange={(next) => setOpen(next)}>
            <PopoverTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Reference another token"
                        title="Reference another token"
                    />
                }
            >
                <LinkIcon />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
                <Command>
                    <CommandInput
                        placeholder={`Reference a ${token.type} token`}
                    />
                    <CommandList>
                        <CommandEmpty>
                            No other {token.type} token can be referenced here.
                        </CommandEmpty>
                        {allowed.map((tier) => {
                            const entries = candidates.filter(
                                (candidate) => candidate.tier === tier,
                            );

                            return (
                                entries.length > 0 && (
                                    <CommandGroup
                                        key={tier}
                                        heading={
                                            <span className="flex items-center gap-2 capitalize">
                                                <TierMark tier={tier} />
                                                {tier}
                                            </span>
                                        }
                                    >
                                        {entries.map((candidate) => {
                                            const css = resolver.resolve(
                                                `var(--${candidate.name})`,
                                                mode,
                                            );

                                            return (
                                                <CommandItem
                                                    key={`${candidate.registry}/${candidate.name}`}
                                                    value={candidate.name}
                                                    className="font-mono text-xs"
                                                    onSelect={() => {
                                                        onPick(
                                                            `var(--${candidate.name})`,
                                                        );
                                                        setOpen(false);
                                                    }}
                                                >
                                                    <TokenGlyph
                                                        type={candidate.type}
                                                        css={css}
                                                    />
                                                    <span className="truncate">
                                                        {candidate.name}
                                                    </span>
                                                    <CommandShortcut className="max-w-32 truncate tracking-normal">
                                                        {css}
                                                    </CommandShortcut>
                                                </CommandItem>
                                            );
                                        })}
                                    </CommandGroup>
                                )
                            );
                        })}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
