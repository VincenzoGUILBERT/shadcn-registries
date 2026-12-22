<?php

declare(strict_types=1);

namespace App\Registry\Tokens;

use App\Registry\Data\Item;
use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Registry\RegistryRepository;
use App\Registry\Source\DependencyResolver;
use App\Registry\Source\ItemSource;
use App\Registry\Source\SourceFile;

/**
 * Answers who references a token, and which items use it.
 */
final class TokenUsage
{
    private ?TokenTable $tokens = null;

    /** @var array<string, list<string>>|null names of the referencing tokens, keyed by token name */
    private ?array $referencedBy = null;

    /** @var array<string, list<SourceFile>>|null keyed by `registry/item` */
    private ?array $itemSources = null;

    public function __construct(
        private readonly RegistryRepository $registries,
        private readonly DependencyResolver $dependencies,
    ) {}

    /**
     * @return list<string> names of the tokens referenced, theme variables being resolved to their token
     */
    public function references(Token $token): array
    {
        $tokens = $this->tokens ??= $this->registries->allTokens();

        return array_values(array_unique(array_map(
            static fn (string $name): string => $tokens->resolve($name)->name ?? $name,
            $token->references(),
        )));
    }

    /**
     * @return list<string>
     */
    public function referencedBy(Token $token): array
    {
        if ($this->referencedBy === null) {
            $this->referencedBy = [];

            foreach ($this->registries->allTokens()->all() as $other) {
                foreach ($this->references($other) as $name) {
                    $this->referencedBy[$name][] = $other->name;
                }
            }
        }

        return $this->referencedBy[$token->name] ?? [];
    }

    /**
     * @return list<string> items, as `registry/item`, whose sources use the token
     */
    public function usedBy(Token $token): array
    {
        return array_keys(array_filter(
            $this->itemSources ??= $this->loadItemSources(),
            static fn (array $sources): bool => array_any($sources, static fn (SourceFile $source): bool => $source->uses($token)),
        ));
    }

    /**
     * Primitive and semantic tokens an item relies on, following references down to the primitives.
     *
     * @return list<Token>
     */
    public function sharedTokensOf(Registry $registry, Item $item): array
    {
        $visible = $this->registries->visibleTokens($registry);
        $files = $this->dependencies->resolve($registry, $item)->files;
        $queue = [...$item->tokens, ...array_values(array_filter(
            $visible->all(),
            static fn (Token $token): bool => array_any($files, static fn (ItemSource $file): bool => $file->source->uses($token)),
        ))];
        $used = [];

        while (($token = array_pop($queue)) !== null) {
            if (! isset($used[$token->name])) {
                $used[$token->name] = true;
                $queue = [...$queue, ...array_values(array_filter(array_map($visible->resolve(...), $token->references())))];
            }
        }

        return array_values(array_filter(
            $visible->all(),
            static fn (Token $token): bool => $token->tier !== TokenTier::Component && isset($used[$token->name]),
        ));
    }

    /**
     * @return array<string, list<SourceFile>>
     */
    private function loadItemSources(): array
    {
        $sources = [];

        foreach ($this->registries->all() as $registry) {
            foreach ($registry->items as $item) {
                $sources["{$registry->name}/{$item->name}"] = array_map(
                    static fn (ItemSource $file): SourceFile => $file->source,
                    $this->dependencies->resolve($registry, $item)->files,
                );
            }
        }

        return $sources;
    }
}
