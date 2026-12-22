<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Source\StringLiteral;

/**
 * Finds hard-coded design values in CSS text.
 *
 * @phpstan-type Literal array{text: string, offset: int}
 */
final readonly class LiteralDetector
{
    /** Underscores are spaces in arbitrary values, so they delimit a literal like any punctuation. */
    private string $dimension;

    private string $namedColor;

    /**
     * @param  list<string>  $forbiddenUnits
     * @param  list<string>  $namedColors
     */
    public function __construct(array $forbiddenUnits, array $namedColors)
    {
        $units = implode('|', $forbiddenUnits);

        $this->dimension = "(?<![a-zA-Z0-9.#\\x01])-?(?:\\d*\\.)?\\d+(?:{$units})(?![a-zA-Z0-9%\\x01])";
        $this->namedColor = '(?<![\w#.-])(?:'.implode('|', $namedColors).')(?![\w(.-])';
    }

    /**
     * Lengths, durations and angles. Zero is not a design decision, whatever its unit.
     *
     * @return list<Literal>
     */
    public function dimensions(string $css): array
    {
        return array_values(array_filter(
            $this->match("/{$this->dimension}/", self::withoutIdentifiers($css)),
            static fn (array $literal): bool => (float) $literal['text'] !== 0.0,
        ));
    }

    /**
     * Whether the whole text is a single dimension, such as `16rem`.
     */
    public function isDimension(string $text): bool
    {
        return preg_match("/^{$this->dimension}$/", $text) === 1 && (float) $text !== 0.0;
    }

    /**
     * Hexadecimal and functional colours. Functions are fine as long as every channel comes from
     * a token: `rgb(from var(--x) r g b / 50%)` is, `oklch(from var(--x) 0.9 c h)` is not.
     *
     * @return list<Literal>
     */
    public function colors(string $css): array
    {
        $hex = '(?<![a-z0-9&\/#\x01-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![a-z0-9\x01-])';

        return [
            ...array_values(array_filter(
                $this->match("/{$hex}/i", $css),
                fn (array $literal): bool => ! $this->isFragment($css, $literal),
            )),
            ...$this->literalFunctions('rgba?|hsla?|hwb|oklch|oklab|lch|lab|color', $css),
        ];
    }

    /**
     * Easing functions with literal parameters.
     *
     * @return list<Literal>
     */
    public function easings(string $css): array
    {
        return $this->literalFunctions('cubic-bezier|steps|linear', $css);
    }

    /**
     * CSS colour keywords such as `white`.
     *
     * @return list<Literal>
     */
    public function namedColors(string $css): array
    {
        $css = (string) preg_replace_callback(
            '/url\([^)]*\)|\'[^\']*\'|"[^"]*"/',
            static fn (array $match): string => str_repeat(' ', strlen($match[0])),
            // Tailwind writes spaces as underscores inside arbitrary values.
            str_replace('_', ' ', self::withoutIdentifiers($css)),
        );

        return $this->match("/{$this->namedColor}/i", $css);
    }

    /**
     * `url(#id)` and prose such as "Order #1234" look like colours but are not.
     *
     * @param  Literal  $literal
     */
    private function isFragment(string $css, array $literal): bool
    {
        if (! str_starts_with($literal['text'], '#')) {
            return false;
        }

        $before = substr($css, 0, $literal['offset']);

        return preg_match('/url\([\'"]?$/', $before) === 1
            || (preg_match('/(?:^|[\s(])([A-Za-z]{2,})\.?\s+$/', $before, $word) === 1
                && preg_match('/^(?:solid|dashed|dotted|double|groove|ridge|inset|outset|in|to|at|important)$/i', $word[1]) !== 1);
    }

    /**
     * Calls whose arguments, alpha aside, contain a number. Interpolated arguments are runtime values.
     *
     * @param  string  $names  regular expression alternation
     * @return list<Literal>
     */
    private function literalFunctions(string $names, string $css): array
    {
        $calls = $this->match("/(?<![a-z0-9-])(?:{$names})(?<arguments>\\((?:[^()]++|(?&arguments))*+\\))/i", $css);

        return array_values(array_filter($calls, static function (array $call): bool {
            $arguments = self::withoutIdentifiers((string) strstr($call['text'], '('));
            $channels = (string) preg_replace('/[\s_]*\/[^\/()]*(?:\([^()]*\))?[^\/()]*\)$/', ')', $arguments);

            return preg_match('/\d/', $channels) === 1 && ! str_contains($channels, StringLiteral::PLACEHOLDER);
        }));
    }

    private static function withoutIdentifiers(string $css): string
    {
        return (string) preg_replace_callback(
            '/--[\w-]+/',
            static fn (array $match): string => str_repeat(' ', strlen($match[0])),
            $css,
        );
    }

    /**
     * @return list<Literal>
     */
    private function match(string $pattern, string $css): array
    {
        preg_match_all($pattern, $css, $matches, PREG_OFFSET_CAPTURE);

        return array_map(
            static fn (array $match): array => ['text' => $match[0], 'offset' => $match[1]],
            $matches[0],
        );
    }
}
