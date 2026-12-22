<?php

declare(strict_types=1);

namespace App\Registry\Source;

final readonly class ItemSource
{
    /**
     * @param  string  $registry  registry owning the file
     * @param  string  $path  relative to that registry's directory
     */
    public function __construct(
        public string $registry,
        public string $path,
        public string $type,
        public SourceFile $source,
    ) {}
}
