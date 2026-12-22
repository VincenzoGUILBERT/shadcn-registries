<?php

declare(strict_types=1);

namespace App\Registry\Tokens;

use App\Registry\Source\DependencyResolver;
use stdClass;

/**
 * The `css` of a manifest or a preset, in the format of the shadcn schema: at-rules and selectors
 * mapped to nested rules, declarations, or `{}` for statements such as `@import "tw-animate-css"`.
 */
final readonly class CssRules
{
    /**
     * @param  array<string, mixed>  $rules
     */
    public function __construct(private array $rules) {}

    /**
     * @return list<string> npm packages the rules load
     */
    public function packages(): array
    {
        $packages = [];

        foreach (array_keys($this->rules) as $rule) {
            if (preg_match('/^@(?:import|plugin)\s+["\']([^"\']+)["\']/', $rule, $match) === 1) {
                $packages[] = DependencyResolver::packageOf($match[1]);
            }
        }

        return array_values(array_unique(array_filter($packages)));
    }

    public function imports(): self
    {
        return $this->filter(static fn (string $rule): bool => str_starts_with($rule, '@import '));
    }

    public function withoutImports(): self
    {
        return $this->filter(static fn (string $rule): bool => ! str_starts_with($rule, '@import '));
    }

    /**
     * @return array<string, mixed> empty rules as objects, which JSON would otherwise turn into lists
     */
    public function toArray(): array
    {
        return array_map(
            static fn (mixed $body): mixed => is_array($body) ? (new self($body)->toArray() ?: new stdClass) : $body,
            $this->rules,
        );
    }

    /**
     * @return list<string> one CSS statement or block per rule
     */
    public function toCss(string $indent = ''): array
    {
        return array_map(
            static fn (string $rule, mixed $body): string => match (true) {
                ! is_array($body) => "{$indent}{$rule}: {$body};",
                $body === [] => "{$indent}{$rule};",
                default => "{$indent}{$rule} {\n".implode("\n", new self($body)->toCss("{$indent}  "))."\n{$indent}}",
            },
            array_keys($this->rules),
            $this->rules,
        );
    }

    /**
     * @param  callable(string): bool  $keep
     */
    private function filter(callable $keep): self
    {
        return new self(array_filter($this->rules, $keep, ARRAY_FILTER_USE_KEY));
    }
}
