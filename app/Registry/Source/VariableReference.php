<?php

declare(strict_types=1);

namespace App\Registry\Source;

/**
 * A custom property read through `var(--x)`, `(--x)`, `(type:--x)` or `[--x]`.
 */
final readonly class VariableReference
{
    private function __construct(
        public string $name,
        public int $offset,
    ) {}

    /**
     * In arbitrary values `_` is a space, so `transform_var(--x)` holds a reference.
     * Names completed by an interpolation (`var(--color-${key})`) are unknowable and skipped.
     *
     * @return list<self> offsets are relative to the text
     */
    public static function allIn(string $text): array
    {
        preg_match_all(
            '/(?:(?<![A-Za-z0-9])var\(\s*|(?<=[-\/])[\[(](?:[a-z-]+:)?)--([\w-]+)(?![\w\x01-])(?!\()/',
            $text,
            $matches,
            PREG_OFFSET_CAPTURE,
        );

        return array_map(
            static fn (array $match): self => new self($match[0], $match[1] - 2),
            $matches[1],
        );
    }
}
