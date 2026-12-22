<?php

declare(strict_types=1);

namespace App\Registry\Data;

final readonly class Item
{
    public const string UNCATEGORIZED = 'uncategorized';

    /**
     * @param  list<array{path: string, type: string}>  $files  declared files, relative to the registry directory
     * @param  list<string>  $dependencies  npm dependencies added to the derived ones
     * @param  list<string>  $registryDependencies  registry dependencies added to the derived ones
     * @param  list<Token>  $tokens  tier 3 tokens
     * @param  list<array<string, mixed>>  $controls
     */
    public function __construct(
        public string $name,
        public string $registry,
        public string $type,
        public string $title,
        public string $description,
        public string $category,
        public array $files,
        public array $dependencies,
        public array $registryDependencies,
        public array $tokens,
        public array $controls,
    ) {}
}
