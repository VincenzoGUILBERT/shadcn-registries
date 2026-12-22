<?php

declare(strict_types=1);

namespace App\Registry;

use App\Registry\Data\Item;
use App\Registry\Data\Registry;
use App\Registry\Exceptions\ScaffoldingFailed;
use App\Registry\Lint\TokenLinter;
use Illuminate\Support\Str;

/**
 * Creates registries and items from the stubs. Never overwrites a file.
 */
final readonly class Scaffolder
{
    public function __construct(
        private RegistryRepository $registries,
        private string $path,
        private string $stubs,
    ) {}

    /**
     * @param  list<string>  $extends
     * @return list<string> created files
     */
    public function registry(string $name, array $extends, string $prefix): array
    {
        $this->assertName($name);

        if ($name === TokenLinter::APP_SCOPE) {
            throw new ScaffoldingFailed("`{$name}` is reserved.");
        }

        if (preg_match('/^(?:[a-z][a-z0-9-]*-)?$/', $prefix) !== 1) {
            throw new ScaffoldingFailed("`{$prefix}` is not a valid prefix: use kebab-case with a trailing dash.");
        }

        foreach ($extends as $parent) {
            if ($this->registries->find($parent) === null) {
                throw new ScaffoldingFailed("Registry `{$parent}` does not exist.");
            }
        }

        $directory = "{$this->path}/{$name}";

        if (is_dir($directory)) {
            throw new ScaffoldingFailed("Registry `{$name}` already exists.");
        }

        $categories = array_merge(...array_map(
            fn (string $parent): array => $this->registries->find($parent)->categories ?? [],
            $extends,
        ));

        return $this->write([
            "{$directory}/manifest.json" => $this->stub('manifest.json', [
                'name' => $name,
                'title' => Str::headline($name),
                'extends' => self::jsonList($extends),
                'prefix' => $prefix,
                'categories' => self::jsonList($categories),
            ]),
            "{$directory}/tokens/primitive.json" => $this->stub('tokens.json', []),
            "{$directory}/tokens/semantic.json" => $this->stub('tokens.json', []),
        ]);
    }

    /**
     * @param  string  $name  the manifest prefix is added when missing
     * @return list<string> created files
     */
    public function item(Registry $registry, string $name, ?string $category): array
    {
        $name = $this->newItemName($registry, $name);

        if ($category !== null && $registry->categories !== [] && ! in_array($category, $registry->categories, true)) {
            throw new ScaffoldingFailed("Unknown category `{$category}`. Use one of: ".implode(', ', $registry->categories).'.');
        }

        $replacements = [
            'registry' => $registry->name,
            'name' => $name,
            'component' => Str::studly($name),
            'variable' => Str::camel($name),
            'title' => Str::headline($name),
            'category' => $category ?? $registry->categories[0] ?? Item::UNCATEGORIZED,
        ];

        return $this->write([
            "{$registry->path}/ui/{$name}.tsx" => $this->stub('ui.tsx', $replacements),
            $registry->itemFile($name) => $this->stub('item.json', $replacements),
            $registry->demoFile($name) => $this->stub('demo.tsx', $replacements),
        ]);
    }

    /**
     * Name a new item gets in a registry, once checked that it is free.
     *
     * @param  string  $name  the manifest prefix is added when missing
     */
    public function newItemName(Registry $registry, string $name): string
    {
        $this->assertName($name);

        if (! str_starts_with($name, $registry->prefix)) {
            $name = $registry->prefix.$name;
        }

        if ($name === 'registry' || $name === ItemBuilder::TOKENS || str_starts_with($name, ItemBuilder::THEME_PREFIX)) {
            throw new ScaffoldingFailed("`{$name}` is reserved.");
        }

        if (isset($registry->items[$name])) {
            throw new ScaffoldingFailed("Item `{$registry->namespace}/{$name}` already exists.");
        }

        return $name;
    }

    private function assertName(string $name): void
    {
        if (preg_match('/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/', $name) !== 1) {
            throw new ScaffoldingFailed("`{$name}` is not a valid name: use kebab-case.");
        }
    }

    /**
     * @param  array<string>  $values
     */
    private static function jsonList(array $values): string
    {
        return '['.implode(', ', array_map(static fn (string $value): string => "\"{$value}\"", array_unique($values))).']';
    }

    /**
     * @param  array<string, string>  $replacements
     */
    private function stub(string $name, array $replacements): string
    {
        return strtr(
            (string) file_get_contents("{$this->stubs}/{$name}.stub"),
            array_combine(
                array_map(static fn (string $key): string => "{{ {$key} }}", array_keys($replacements)),
                $replacements,
            ),
        );
    }

    /**
     * @param  array<string, string>  $contents  keyed by absolute path
     * @return list<string>
     */
    private function write(array $contents): array
    {
        foreach (array_keys($contents) as $path) {
            if (file_exists($path)) {
                throw new ScaffoldingFailed("`{$path}` already exists.");
            }
        }

        foreach ($contents as $path => $content) {
            if (! is_dir(dirname($path))) {
                mkdir(dirname($path), recursive: true);
            }

            file_put_contents($path, $content);
        }

        $this->registries->flush();

        return array_keys($contents);
    }
}
