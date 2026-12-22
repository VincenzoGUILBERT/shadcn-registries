<?php

declare(strict_types=1);

namespace App\Registry\Source;

use App\Registry\Data\Item;
use App\Registry\Data\Registry;
use App\Registry\RegistryRepository;

/**
 * Derives the files and dependencies of an item from its imports.
 */
final readonly class DependencyResolver
{
    /** Provided by every React project. */
    private const array PEER_PACKAGES = ['react', 'react-dom'];

    private const array SHARED_TYPES = ['hooks' => 'registry:hook', 'lib' => 'registry:lib'];

    public function __construct(private RegistryRepository $registries) {}

    public function resolve(Registry $registry, Item $item): ResolvedItem
    {
        $files = $dependencies = $registryDependencies = [];
        $queue = [];

        foreach ($item->files as $file) {
            $queue[] = [$registry, $file['path'], $file['type']];
        }

        while (($next = array_shift($queue)) !== null) {
            [$owner, $path, $type] = $next;
            $absolute = "{$owner->path}/{$path}";

            if (isset($files[$absolute]) || ! is_file($absolute)) {
                continue;
            }

            $source = $this->registries->source($absolute);
            $files[$absolute] = new ItemSource($owner->name, $path, $type, $source);

            foreach ($source->imports() as $import) {
                $package = self::packageOf($import);

                if ($package !== null) {
                    $dependencies[] = $package;
                } elseif (preg_match('#^@/registry/([\w-]+)/(ui|hooks|lib)/(.+)$#', $import, $match) === 1) {
                    $target = $this->registries->find($match[1]) ?? ($match[1] === $registry->name ? $registry : null);

                    if ($target === null) {
                        continue;
                    }

                    if ($match[2] === 'ui') {
                        $imported = $target->itemOwning("ui/{$match[3]}.tsx")->name ?? $match[3];
                        $registryDependencies[] = "{$target->namespace}/{$imported}";
                    } else {
                        $queue[] = [$target, self::locate($target, "{$match[2]}/{$match[3]}"), self::SHARED_TYPES[$match[2]]];
                    }
                }
            }
        }

        return new ResolvedItem(
            files: array_values($files),
            dependencies: self::sorted([...$dependencies, ...$item->dependencies]),
            registryDependencies: array_values(array_unique([
                ...$this->tokenDependencies($registry),
                ...array_diff(
                    self::sorted([...$registryDependencies, ...$item->registryDependencies]),
                    ["{$registry->namespace}/{$item->name}"],
                ),
            ])),
        );
    }

    /**
     * @return list<string> the `tokens` items an item of the registry relies on
     */
    public function tokenDependencies(Registry $registry): array
    {
        return array_map(
            static fn (Registry $visible): string => "{$visible->namespace}/tokens",
            [...$this->registries->ancestors($registry), $registry],
        );
    }

    /**
     * npm package of a bare specifier, null for aliases, relative paths and peers.
     */
    private static function packageOf(string $import): ?string
    {
        if (preg_match('#^(@[\w.-]+/[\w.-]+|[a-zA-Z0-9][\w.-]*)(?:/|$)#', $import, $match) !== 1) {
            return null;
        }

        return in_array($match[1], self::PEER_PACKAGES, true) ? null : $match[1];
    }

    private static function locate(Registry $registry, string $module): string
    {
        return is_file("{$registry->path}/{$module}.tsx") ? "{$module}.tsx" : "{$module}.ts";
    }

    /**
     * @param  list<string>  $values
     * @return list<string>
     */
    private static function sorted(array $values): array
    {
        $values = array_unique($values);
        sort($values);

        return $values;
    }
}
