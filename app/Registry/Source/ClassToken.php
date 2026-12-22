<?php

declare(strict_types=1);

namespace App\Registry\Source;

/**
 * A Tailwind class split into its variants and its utility: `dark:hover:bg-primary/80`.
 */
final readonly class ClassToken
{
    /**
     * @param  string  $utility  without variants, leading `-` and important markers
     * @param  int  $offset  byte offset of the class in the source
     * @param  int  $utilityOffset  byte offset of the utility in the source
     */
    private function __construct(
        public string $class,
        public string $utility,
        public int $offset,
        public int $utilityOffset,
    ) {}

    public static function parse(string $class, int $offset): self
    {
        $start = self::variantsLength($class);

        // `!` marks important classes, before (Tailwind 3) or after (Tailwind 4) the utility.
        $start += strspn($class, '!-', $start);

        return new self($class, rtrim(substr($class, $start), '!'), $offset, $offset + $start);
    }

    /**
     * Arbitrary values of the utility: the content of `[…]` and of the `(--x)` shorthand.
     *
     * @return list<array{text: string, offset: int}>
     */
    public function arbitraryValues(): array
    {
        if (preg_match('/^(?:[a-z@][\w.%\/-]*[-\/])?[\[(]/', $this->utility) !== 1) {
            return [];
        }

        preg_match_all(
            '/(?<=[-\/]|^)(?:(\[(?:[^\[\]]++|(?1))*+\])|(\((?:[^()]++|(?2))*+\)))/',
            $this->utility,
            $matches,
            PREG_OFFSET_CAPTURE,
        );

        return array_map(
            fn (array $match): array => [
                'text' => substr($match[0], 1, -1),
                'offset' => $this->utilityOffset + $match[1] + 1,
            ],
            $matches[0],
        );
    }

    /**
     * Length of the `variant:` prefix. Colons nested in brackets belong to selectors or type hints.
     */
    private static function variantsLength(string $class): int
    {
        $depth = 0;
        $end = 0;

        for ($i = 0, $length = strlen($class); $i < $length; $i++) {
            match ($class[$i]) {
                '[', '(' => $depth++,
                ']', ')' => $depth--,
                ':' => $depth === 0 ? $end = $i + 1 : null,
                default => null,
            };
        }

        return $end;
    }
}
