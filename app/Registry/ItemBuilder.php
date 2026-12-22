<?php

declare(strict_types=1);

namespace App\Registry;

use App\Registry\Data\Item;
use App\Registry\Data\Preset;
use App\Registry\Data\Registry;
use App\Registry\Source\DependencyResolver;
use App\Registry\Source\ItemSource;
use App\Registry\Tokens\CssVariables;
use stdClass;

/**
 * Builds the JSON documents consumed by the shadcn CLI.
 *
 * @phpstan-type RegistryItem array<string, mixed>
 */
final readonly class ItemBuilder
{
    public const string TOKENS = 'tokens';

    public const string THEME_PREFIX = 'theme-';

    private const string SCHEMA = 'https://ui.shadcn.com/schema';

    public function __construct(
        private RegistryRepository $registries,
        private DependencyResolver $dependencies,
    ) {}

    /**
     * @return list<string> names of every item served, special ones first
     */
    public function names(Registry $registry): array
    {
        return [
            self::TOKENS,
            ...array_map(static fn (Preset $preset): string => self::THEME_PREFIX.$preset->name, $registry->presets),
            ...array_map(strval(...), array_keys($registry->items)),
        ];
    }

    /**
     * @return RegistryItem|null
     */
    public function build(Registry $registry, string $name): ?array
    {
        $item = $this->buildDocument($registry, $name);

        return $item === null ? null : ['$schema' => self::SCHEMA.'/registry-item.json', ...$item];
    }

    /**
     * @return array{'$schema': string, name: string, homepage: string, items: list<RegistryItem>}
     */
    public function index(Registry $registry): array
    {
        $items = [];

        foreach ($this->names($registry) as $name) {
            $item = $this->buildDocument($registry, $name);

            if ($item === null) {
                continue;
            }

            if (isset($item['files'])) {
                $item['files'] = array_map(
                    static fn (array $file): array => array_diff_key($file, ['content' => true]),
                    $item['files'],
                );
            }

            $items[] = $item;
        }

        return [
            '$schema' => self::SCHEMA.'/registry.json',
            'name' => $registry->name,
            'homepage' => route('registries.show', $registry->name),
            'items' => $items,
        ];
    }

    /**
     * @return RegistryItem|null
     */
    private function buildDocument(Registry $registry, string $name): ?array
    {
        if ($name === self::TOKENS) {
            return $this->tokensItem($registry);
        }

        if (isset($registry->items[$name])) {
            return $this->componentItem($registry, $registry->items[$name]);
        }

        $preset = array_find(
            $registry->presets,
            static fn (Preset $preset): bool => self::THEME_PREFIX.$preset->name === $name,
        );

        return $preset === null ? null : $this->themeItem($registry, $preset);
    }

    /**
     * Typed `registry:theme` because the CLI installs themes without files and merges them before
     * any other item, so presets and component tokens always win over the shared ones.
     *
     * @return RegistryItem
     */
    private function tokensItem(Registry $registry): array
    {
        return array_filter([
            'name' => self::TOKENS,
            'type' => 'registry:theme',
            'title' => "{$registry->title} tokens",
            'description' => "Primitive and semantic design tokens shared by every {$registry->namespace} item.",
            'dependencies' => self::packages($registry),
            'registryDependencies' => array_values(array_diff(
                $this->dependencies->tokenDependencies($registry),
                ["{$registry->namespace}/".self::TOKENS],
            )),
            'css' => $registry->css->toArray(),
        ]) + ['cssVars' => CssVariables::fromTokens($registry->tokens)->toArray() ?: new stdClass];
    }

    /**
     * @return RegistryItem
     */
    private function themeItem(Registry $registry, Preset $preset): array
    {
        return array_filter([
            'name' => self::THEME_PREFIX.$preset->name,
            'type' => 'registry:theme',
            'title' => $preset->title,
            'description' => $preset->description,
            'dependencies' => self::packages($preset),
            'registryDependencies' => $this->dependencies->tokenDependencies($registry),
            'css' => $preset->css->toArray(),
        ]) + ['cssVars' => CssVariables::fromPreset($preset, $this->registries->visibleTokens($registry))->toArray() ?: new stdClass];
    }

    /**
     * @return list<string>
     */
    private static function packages(Registry|Preset $source): array
    {
        return array_values(array_unique([...$source->css->packages(), ...$source->dependencies]));
    }

    /**
     * @return RegistryItem
     */
    private function componentItem(Registry $registry, Item $item): array
    {
        $resolved = $this->dependencies->resolve($registry, $item);

        return array_filter([
            'name' => $item->name,
            'type' => $item->type,
            'title' => $item->title,
            'description' => $item->description,
            'categories' => $item->category === Item::UNCATEGORIZED ? [] : [$item->category],
            'dependencies' => $resolved->dependencies,
            'registryDependencies' => $resolved->registryDependencies,
            'files' => array_map(static fn (ItemSource $file): array => [
                'path' => "registry/{$file->registry}/{$file->path}",
                'type' => $file->type,
                'content' => $file->source->content,
            ], $resolved->files),
            'cssVars' => CssVariables::fromTokens($item->tokens)->toArray(),
        ]);
    }
}
