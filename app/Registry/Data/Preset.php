<?php

declare(strict_types=1);

namespace App\Registry\Data;

final readonly class Preset
{
    /**
     * @param  array<string, array{value?: string, light?: string, dark?: string}>  $tokens
     */
    public function __construct(
        public string $name,
        public string $title,
        public ?string $description,
        public array $tokens,
    ) {}
}
