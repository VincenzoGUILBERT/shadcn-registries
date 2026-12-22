<?php

declare(strict_types=1);

namespace App\Registry\Source;

/**
 * Everything an item needs once its imports have been followed.
 */
final readonly class ResolvedItem
{
    /**
     * @param  list<ItemSource>  $files
     * @param  list<string>  $dependencies  npm packages
     * @param  list<string>  $registryDependencies  namespaced item names
     */
    public function __construct(
        public array $files,
        public array $dependencies,
        public array $registryDependencies,
    ) {}
}
