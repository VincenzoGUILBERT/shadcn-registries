<?php

declare(strict_types=1);

namespace App\Registry\Exceptions;

use RuntimeException;

final class InvalidTokenChange extends RuntimeException
{
    public function __construct(public readonly int $index, string $message)
    {
        parent::__construct($message);
    }
}
