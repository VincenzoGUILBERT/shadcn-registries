<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Tokens\TokenTable;

/**
 * Replacement hints for hard-coded utilities.
 */
final readonly class Suggestions
{
    /** Utilities whose numeric values are multiples of `--spacing` (0.25rem). */
    private const string SPACING_ROOTS = '/^(?:[pm][trblxyse]?|gap(?:-[xy])?|space-[xy]|(?:min-|max-)?[wh]|size|inset(?:-[xyse])?|top|right|bottom|left|start|end|basis|translate-[xy]|translate|scroll-[pm][trblxyse]?|indent)$/';

    public static function forDuration(TokenTable $tokens, string $utility): string
    {
        $value = (string) preg_replace('/^\D+/', '', $utility);
        $root = (string) preg_replace('/-\d+$/', '', $utility);
        $token = $tokens->nearestSemantic('duration', (float) $value)->name ?? 'duration-fast';

        return "{$root}-(--{$token})";
    }

    public static function forZIndex(TokenTable $tokens, string $value): string
    {
        return 'z-(--'.($tokens->nearestSemantic('z-index', (float) $value)->name ?? 'z-popover').')';
    }

    public static function forPalette(string $utility): string
    {
        $root = (string) strstr($utility, '-', true);

        return match ($root) {
            'text', 'fill', 'stroke', 'caret', 'decoration' => "Use a semantic colour such as `{$root}-foreground` or `{$root}-primary-foreground`.",
            'border', 'divide', 'outline', 'ring' => "Use a semantic colour such as `{$root}-border` or `{$root}-ring`.",
            default => "Use a semantic colour such as `{$root}-background` or `{$root}-primary`.",
        };
    }

    /**
     * @param  string  $utility  e.g. `rounded-[13px]`
     * @param  string  $value  content of the brackets
     */
    public static function forArbitraryValue(string $utility, string $value): string
    {
        $root = rtrim((string) strstr($utility, '[', true), '-');

        if (preg_match(self::SPACING_ROOTS, $root) === 1 && preg_match('/^(-?)(\d*\.?\d+)(px|rem)$/', $value, $match) === 1) {
            $steps = $match[3] === 'px' ? (float) $match[2] / 4 : (float) $match[2] * 4;

            if (fmod($steps * 4, 1.0) === 0.0) {
                return "{$match[1]}{$root}-{$steps}";
            }
        }

        return $root === '' || str_starts_with($value, '--')
            ? 'Declare a token in the item JSON and reference it with `var(--…)`.'
            : "Use the Tailwind scale, or declare a component token and write `{$root}-(--<item>-…)`.";
    }
}
