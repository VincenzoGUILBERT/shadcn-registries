<?php

declare(strict_types=1);

namespace App\Registry\Data;

final readonly class Registry
{
    /**
     * @param  string  $path  absolute directory
     * @param  list<string>  $extends
     * @param  list<string>  $categories
     * @param  list<string>  $dependencies  npm packages the shared tokens rely on, such as fonts
     * @param  array<string, Item>  $items  keyed and sorted by name
     * @param  list<Token>  $tokens  tier 1 and tier 2 tokens
     * @param  list<Preset>  $presets
     */
    public function __construct(
        public string $name,
        public string $path,
        public string $namespace,
        public string $title,
        public string $description,
        public array $extends,
        public string $prefix,
        public array $categories,
        public array $dependencies,
        public array $items,
        public array $tokens,
        public array $presets,
    ) {}

    /**
     * @return list<Token> tokens of every tier declared by this registry
     */
    public function allTokens(): array
    {
        return [
            ...$this->tokens,
            ...array_merge(...array_values(array_map(static fn (Item $item): array => $item->tokens, $this->items))),
        ];
    }

    public function itemOwning(string $file): ?Item
    {
        return array_find(
            $this->items,
            static fn (Item $item): bool => in_array($file, array_column($item->files, 'path'), true),
        );
    }

    /**
     * Absolute path of the JSON file declaring the token.
     */
    public function tokenFile(Token $token): string
    {
        return $token->item === null
            ? "{$this->path}/tokens/{$token->tier->value}.json"
            : $this->itemFile($token->item);
    }

    public function itemFile(string $item): string
    {
        return "{$this->path}/items/{$item}.json";
    }

    public function demoFile(string $item): string
    {
        return "{$this->path}/demos/{$item}.tsx";
    }
}
