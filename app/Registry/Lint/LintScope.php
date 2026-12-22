<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Tokens\TokenTable;
use Illuminate\Support\Str;

/**
 * What a source is allowed to reference.
 */
final readonly class LintScope
{
    /**
     * @param  TokenTable  $tokens  tokens visible from the source
     * @param  list<string>  $knownVariables  other variables always available, `*` and `[a-z]` patterns allowed
     * @param  list<string>|null  $importableRegistries  null outside registries, where imports are free
     */
    public function __construct(
        public TokenTable $tokens,
        public array $knownVariables,
        public ?array $importableRegistries = null,
    ) {}

    public function knows(string $variable): bool
    {
        return $this->tokens->resolve($variable) !== null || $this->isBuiltIn($variable);
    }

    public function isBuiltIn(string $variable): bool
    {
        return array_any(
            $this->knownVariables,
            static fn (string $pattern): bool => $pattern === $variable || fnmatch($pattern, $variable),
        );
    }

    /**
     * Declared token whose name is the closest to a mistyped one.
     */
    public function similarTo(string $variable): ?string
    {
        $best = null;
        $shortest = max(2, intdiv(strlen($variable), 4)) + 1;

        foreach (array_keys($this->tokens->all()) as $name) {
            $distance = levenshtein($variable, (string) $name);

            if ($distance < $shortest) {
                $shortest = $distance;
                $best = (string) $name;
            }
        }

        return $best ?? (($closest = Str::after($variable, 'color-')) !== $variable && $this->tokens->resolve($closest) !== null ? $closest : null);
    }
}
