import { useId } from 'react';
import type { KeyboardEvent } from 'react';

import { ColorEditor } from '@/components/tokens/color-editor';
import { ReferencePicker } from '@/components/tokens/reference-picker';
import { TokenGlyph } from '@/components/tokens/token-preview';
import type { ColorMode } from '@/lib/theme';
import { isValidValue } from '@/lib/tokens';
import type { TokenResolver } from '@/lib/tokens';
import { Input } from '@/registry/base/ui/input';
import type { Token } from '@/types/registry';

const unitSteps: Record<string, number> = {
    rem: 0.0625,
    em: 0.0625,
    px: 1,
    ms: 10,
    s: 0.05,
    '%': 1,
};

/** Nudges `0.5rem` by one step, null when the value is not a plain number. */
function nudge(css: string, type: Token['type'], direction: number) {
    const match = /^(-?[\d.]+)([a-z%]*)$/i.exec(css.trim());

    if (!match) {
        return null;
    }

    const [, amount, unit] = match;
    const step = unitSteps[unit] ?? (type === 'opacity' ? 0.05 : 1);
    const next = Number(amount) + step * direction;

    return `${Number(next.toFixed(4))}${unit}`;
}

interface ValueFieldProps {
    label: string;
    token: Token;
    tokens: Token[];
    resolver: TokenResolver;
    mode: ColorMode;
    css: string;
    onChange: (css: string) => void;
}

export function ValueField({
    label,
    token,
    tokens,
    resolver,
    mode,
    css,
    onChange,
}: ValueFieldProps) {
    const id = useId();
    const resolved = resolver.resolve(css, mode);
    const isValid = isValidValue(token.type, resolved);

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
            return;
        }

        const direction =
            (event.key === 'ArrowUp' ? 1 : -1) * (event.shiftKey ? 10 : 1);
        const next = nudge(css, token.type, direction);

        if (next !== null) {
            event.preventDefault();
            onChange(next);
        }
    };

    return (
        <div className="grid gap-1">
            <label htmlFor={id} className="text-xs text-muted-foreground">
                {label}
            </label>
            <div className="flex items-center gap-1.5">
                {token.type === 'color' ? (
                    <ColorEditor
                        css={resolved}
                        label={label}
                        onChange={onChange}
                    />
                ) : (
                    <TokenGlyph type={token.type} css={resolved} />
                )}
                <Input
                    id={id}
                    value={css}
                    spellCheck={false}
                    autoComplete="off"
                    aria-invalid={!isValid}
                    aria-describedby={`${id}-hint`}
                    className="h-7 px-2 font-mono text-xs shadow-none md:text-xs"
                    onChange={(event) => onChange(event.target.value)}
                    onKeyDown={onKeyDown}
                />
                <ReferencePicker
                    token={token}
                    tokens={tokens}
                    resolver={resolver}
                    mode={mode}
                    onPick={onChange}
                />
            </div>
            <p
                id={`${id}-hint`}
                className={`pl-6 font-mono text-xs break-all ${isValid ? 'text-muted-foreground' : 'text-destructive'}`}
            >
                {isValid
                    ? resolved !== css && resolved
                    : `Not a valid ${token.type} value`}
            </p>
        </div>
    );
}
