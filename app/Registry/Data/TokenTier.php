<?php

declare(strict_types=1);

namespace App\Registry\Data;

enum TokenTier: string
{
    case Primitive = 'primitive';
    case Semantic = 'semantic';
    case Component = 'component';
}
