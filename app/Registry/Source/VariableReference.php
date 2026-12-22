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
     * Names completed by an interpolation (`var(--color-${key})`) are unknowable and skipped.
     *
     * @return list<self> offsets are relative to the text
     */
    public static function allIn(string $text): array
    {
        preg_match_all(
            '/(?:\bvar\(\s*|(?<=[-\/])[\[(](?:[a-z-]+:)?)--([\w-]+)(?![\w\x01-])(?!\()/',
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
