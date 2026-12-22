import { cn } from 'cn';

/** Colour chip. `css` may be any CSS colour, `var()` included. */
export function Swatch({
    css,
    className,
}: {
    css: string;
    className?: string;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                'relative inline-block size-4 shrink-0 overflow-hidden rounded-sm swatch-checker after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-foreground/20',
                className,
            )}
        >
            <span
                className="block size-full"
                style={{ backgroundColor: css }}
            />
        </span>
    );
}
