<?php

declare(strict_types=1);

namespace App\Registry;

use App\Registry\Data\Item;
use App\Registry\Data\Preset;
use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Registry\Source\SourceFile;
use App\Registry\Tokens\CssRules;
use App\Registry\Tokens\TokenTable;
use Illuminate\Support\Str;

/**
 * Loads registries from disk. Everything is memoized for the lifetime of the instance.
 */
final class RegistryRepository
{
    /** @var array<string, Registry>|null */
    private ?array $registries = null;

    /** @var array<string, SourceFile> */
    private array $sources = [];

    public function __construct(private readonly string $path) {}

    /**
     * @return array<string, Registry> keyed by name, extended registries first
     */
    public function all(): array
    {
        return $this->registries ??= $this->discover();
    }

    public function find(string $name): ?Registry
    {
        return $this->all()[$name] ?? null;
    }

    /**
     * @return list<Registry> registries extended directly or transitively, furthest first
     */
    public function ancestors(Registry $registry): array
    {
        $ancestors = [];
        $this->collectAncestors($registry, $ancestors);
        unset($ancestors[$registry->name]);

        return array_values($ancestors);
    }

    /**
     * Tokens a registry may use: its own and those of the registries it extends.
     */
    public function visibleTokens(Registry $registry): TokenTable
    {
        $tokens = array_map(
            static fn (Registry $visible): array => $visible->allTokens(),
            [...$this->ancestors($registry), $registry],
        );

        return new TokenTable(array_merge(...$tokens));
    }

    public function allTokens(): TokenTable
    {
        return new TokenTable(array_merge(...array_values(array_map(
            static fn (Registry $registry): array => $registry->allTokens(),
            $this->all(),
        ))));
    }

    public function source(string $path): SourceFile
    {
        return $this->sources[$path] ??= SourceFile::read($path);
    }

    public function flush(): void
    {
        $this->registries = null;
        $this->sources = [];
    }

    /**
     * Loads a single registry directory, whether or not it lives under the configured path.
     */
    public function load(string $path): Registry
    {
        $manifest = JsonFile::read("{$path}/manifest.json");
        $name = basename($path);

        return new Registry(
            name: $name,
            path: $path,
            namespace: (string) ($manifest['namespace'] ?? "@{$name}"),
            title: (string) ($manifest['title'] ?? Str::headline($name)),
            description: (string) ($manifest['description'] ?? ''),
            extends: array_values((array) ($manifest['extends'] ?? [])),
            prefix: (string) ($manifest['prefix'] ?? ''),
            categories: array_values((array) ($manifest['categories'] ?? [])),
            dependencies: array_values((array) ($manifest['dependencies'] ?? [])),
            css: new CssRules((array) ($manifest['css'] ?? [])),
            items: $this->loadItems($path),
            tokens: [
                ...$this->loadTokens("{$path}/tokens/primitive.json", $name, TokenTier::Primitive),
                ...$this->loadTokens("{$path}/tokens/semantic.json", $name, TokenTier::Semantic),
            ],
            presets: $this->loadPresets($path),
        );
    }

    /**
     * @return array<string, Registry>
     */
    private function discover(): array
    {
        $loaded = [];

        foreach (glob("{$this->path}/*", GLOB_ONLYDIR) ?: [] as $directory) {
            if (! str_starts_with(basename($directory), '_')) {
                $loaded[basename($directory)] = $this->load($directory);
            }
        }

        $this->registries = $loaded;
        $sorted = [];

        foreach ($loaded as $registry) {
            $this->collectAncestors($registry, $sorted);
        }

        return $sorted;
    }

    /**
     * @param  array<string, Registry>  $collected
     * @param  list<string>  $visiting  guards against circular `extends`
     */
    private function collectAncestors(Registry $registry, array &$collected, array $visiting = []): void
    {
        if (isset($collected[$registry->name]) || in_array($registry->name, $visiting, true)) {
            return;
        }

        foreach ($registry->extends as $name) {
            $parent = $this->find($name);

            if ($parent !== null) {
                $this->collectAncestors($parent, $collected, [...$visiting, $registry->name]);
            }
        }

        $collected[$registry->name] = $registry;
    }

    /**
     * @return array<string, Item>
     */
    private function loadItems(string $path): array
    {
        $items = [];
        $claimed = [];

        foreach (glob("{$path}/items/*.json") ?: [] as $file) {
            $name = basename($file, '.json');
            $items[$name] = $this->loadItem($name, JsonFile::read($file), $path);
            $claimed = [...$claimed, ...array_column($items[$name]->files, 'path')];
        }

        foreach (glob("{$path}/ui/*.tsx") ?: [] as $file) {
            $name = basename($file, '.tsx');

            if (! isset($items[$name]) && ! in_array("ui/{$name}.tsx", $claimed, true)) {
                $items[$name] = $this->loadItem($name, [], $path);
            }
        }

        ksort($items);

        return $items;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function loadItem(string $name, array $data, string $path): Item
    {
        $registry = basename($path);
        $type = (string) ($data['type'] ?? 'registry:ui');
        $directory = ['registry:hook' => 'hooks', 'registry:lib' => 'lib'][$type] ?? 'ui';
        $tokens = [];

        foreach ((array) ($data['tokens'] ?? []) as $tokenName => $token) {
            $tokens[] = Token::fromArray((string) $tokenName, (array) $token, $registry, TokenTier::Component, $name);
        }

        return new Item(
            name: $name,
            registry: $registry,
            type: $type,
            title: (string) ($data['title'] ?? Str::headline($name)),
            description: (string) ($data['description'] ?? ''),
            category: (string) ($data['category'] ?? Item::UNCATEGORIZED),
            files: array_values((array) ($data['files'] ?? [[
                'path' => Registry::moduleFileIn($path, "{$directory}/{$name}"),
                'type' => $directory === 'ui' ? 'registry:ui' : $type,
            ]])),
            dependencies: array_values((array) ($data['dependencies'] ?? [])),
            registryDependencies: array_values((array) ($data['registryDependencies'] ?? [])),
            tokens: $tokens,
            controls: array_values((array) ($data['controls'] ?? [])),
        );
    }

    /**
     * @return list<Token>
     */
    private function loadTokens(string $file, string $registry, TokenTier $tier): array
    {
        $tokens = [];

        foreach ((array) (JsonFile::read($file)['tokens'] ?? []) as $name => $token) {
            $tokens[] = Token::fromArray((string) $name, (array) $token, $registry, $tier);
        }

        return $tokens;
    }

    /**
     * @return list<Preset>
     */
    private function loadPresets(string $path): array
    {
        return array_map(static function (string $file): Preset {
            $data = JsonFile::read($file);
            $name = basename($file, '.json');

            return new Preset(
                name: $name,
                title: (string) ($data['title'] ?? Str::headline($name)),
                description: isset($data['description']) ? (string) $data['description'] : null,
                dependencies: array_values((array) ($data['dependencies'] ?? [])),
                css: new CssRules((array) ($data['css'] ?? [])),
                tokens: (array) ($data['tokens'] ?? []),
            );
        }, glob("{$path}/themes/*.json") ?: []);
    }
}
