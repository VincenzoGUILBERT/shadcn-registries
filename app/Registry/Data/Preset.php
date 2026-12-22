<?php

declare(strict_types=1);

namespace App\Registry\Data;

use App\Registry\Tokens\CssRules;

final readonly class Preset
{
    /**
     * @param  list<string>  $dependencies  npm packages added to those the stylesheet rules load
     * @param  CssRules  $css  stylesheet rules the overrides rely on, such as the import of a font
     * @param  array<string, array{value?: string, light?: string, dark?: string}>  $tokens
     */
    public function __construct(
        public string $name,
        public string $title,
        public ?string $description,
        public array $dependencies,
        public CssRules $css,
        public array $tokens,
    ) {}
}
