<?php

declare(strict_types=1);

namespace App\Registry;

use App\Registry\Data\Item;
use App\Registry\Data\Preset;
use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Registry\Lint\LintReports;
use App\Registry\Source\DependencyResolver;
use App\Registry\Source\ItemSource;
use App\Registry\Tokens\TokenUsage;

/**
 * Shapes registry data into the page props declared in resources/js/types/registry.ts.
 */
final readonly class RegistryPresenter
{
    public function __construct(
        private RegistryRepository $registries,
        private DependencyResolver $dependencies,
        private LintReports $reports,
        private TokenUsage $usage,
    ) {}

    /**
     * @return list<array<string, mixed>> `NavRegistry[]`
     */
    public function navigation(): array
    {
        return array_map(fn (Registry $registry): array => [
            'name' => $registry->name,
            'namespace' => $registry->namespace,
            'title' => $registry->title,
            'categories' => $registry->categories,
            'presets' => array_map(static fn (Preset $preset): array => [
                'name' => $preset->name,
                'title' => $preset->title,
            ], $registry->presets),
            'itemCount' => count($registry->items),
            'lintPassed' => $this->reports->forRegistry($registry)->report->passed(),
            'items' => array_map(fn (Item $item): array => [
                'name' => $item->name,
                'title' => $item->title,
                'category' => $item->category,
                'lintPassed' => $this->reports->forRegistry($registry)->forItem($item->name)->passed(),
            ], array_values($registry->items)),
        ], array_values($this->registries->all()));
    }

    /**
     * @return array<string, mixed> `RegistrySummary`
     */
    public function summary(Registry $registry): array
    {
        $tokens = $registry->allTokens();
        $counts = [];

        foreach (TokenTier::cases() as $tier) {
            $counts[$tier->value] = count(array_filter($tokens, static fn (Token $token): bool => $token->tier === $tier));
        }

        return [
            'name' => $registry->name,
            'title' => $registry->title,
            'description' => $registry->description,
            'extends' => $registry->extends,
            'prefix' => $registry->prefix,
            'categories' => $registry->categories,
            'itemCount' => count($registry->items),
            'tokenCounts' => $counts,
            'presets' => $this->presets($registry),
            'lint' => $this->reports->forRegistry($registry)->report->summary(),
            ...$this->consumption($registry),
            'requires' => array_map($this->consumption(...), $this->registries->ancestors($registry)),
        ];
    }

    /**
     * @return array{namespace: string, urlTemplate: string} `RegistryNamespace`
     */
    private function consumption(Registry $registry): array
    {
        return [
            'namespace' => $registry->namespace,
            'urlTemplate' => url("/r/{$registry->name}").'/{name}.json',
        ];
    }

    /**
     * @return list<array<string, mixed>> `ItemSummary[]`
     */
    public function items(Registry $registry): array
    {
        return array_map(fn (Item $item): array => $this->item($registry, $item), array_values($registry->items));
    }

    /**
     * @return array<string, mixed> `ItemDetail`
     */
    public function itemDetail(Registry $registry, Item $item): array
    {
        $resolved = $this->dependencies->resolve($registry, $item);
        $demo = $registry->demoFile($item->name);
        $names = array_keys($registry->items);
        $position = (int) array_search($item->name, $names, true);

        return [
            ...$this->item($registry, $item),
            'files' => array_map(static fn (ItemSource $file): array => [
                'path' => $file->registry === $registry->name ? $file->path : "../{$file->registry}/{$file->path}",
                'type' => $file->type,
                'content' => $file->source->content,
            ], $resolved->files),
            'demoSource' => is_file($demo) ? $this->registries->source($demo)->content : null,
            'dependencies' => $resolved->dependencies,
            'registryDependencies' => $resolved->registryDependencies,
            'tokens' => array_map($this->token(...), $item->tokens),
            'usedTokens' => array_map($this->token(...), $this->usage->sharedTokensOf($registry, $item)),
            'controls' => $item->controls,
            'lintReport' => $this->reports->forRegistry($registry)->forItem($item->name)->toArray(),
            'installCommand' => "npx shadcn@latest add {$registry->namespace}/{$item->name}",
            'jsonUrl' => url("/r/{$registry->name}/{$item->name}.json"),
            'previous' => $this->neighbour($registry, $names[$position - 1] ?? null),
            'next' => $this->neighbour($registry, $names[$position + 1] ?? null),
        ];
    }

    /**
     * @return list<array<string, mixed>> `Token[]` visible from the registry, its own first
     */
    public function tokens(Registry $registry): array
    {
        $tokens = array_map(
            static fn (Registry $visible): array => $visible->allTokens(),
            [$registry, ...array_reverse($this->registries->ancestors($registry))],
        );

        return array_map($this->token(...), array_merge(...$tokens));
    }

    /**
     * @return list<array<string, mixed>> `Preset[]` acting on the registry: inherited ones, then its own
     */
    public function presets(Registry $registry): array
    {
        $presets = array_map(
            static fn (Registry $visible): array => array_map(static fn (Preset $preset): array => [
                'name' => $preset->name,
                'registry' => $visible->name,
                'title' => $preset->title,
                'description' => $preset->description,
                'tokens' => (object) $preset->tokens,
            ], $visible->presets),
            [...$this->registries->ancestors($registry), $registry],
        );

        return array_merge(...$presets);
    }

    /**
     * @return array<string, mixed>
     */
    private function item(Registry $registry, Item $item): array
    {
        return [
            'name' => $item->name,
            'registry' => $registry->name,
            'type' => $item->type,
            'title' => $item->title,
            'description' => $item->description,
            'category' => $item->category,
            'tokenCount' => count($item->tokens),
            'hasDemo' => is_file($registry->demoFile($item->name)),
            'lint' => $this->reports->forRegistry($registry)->forItem($item->name)->summary(),
        ];
    }

    /**
     * @return array<string, mixed> `Token`
     */
    public function token(Token $token): array
    {
        return [
            'name' => $token->name,
            'registry' => $token->registry,
            'tier' => $token->tier->value,
            'type' => $token->type,
            'description' => $token->description,
            'group' => $token->group,
            'value' => $token->value,
            'light' => $token->light,
            'dark' => $token->dark,
            'item' => $token->item,
            'theme' => $token->theme,
            'references' => $this->usage->references($token),
            'referencedBy' => $this->usage->referencedBy($token),
            'usedBy' => $this->usage->usedBy($token),
        ];
    }

    /**
     * @return array{name: string, title: string}|null
     */
    private function neighbour(Registry $registry, ?string $name): ?array
    {
        return $name === null ? null : ['name' => $name, 'title' => $registry->items[$name]->title];
    }
}
