<?php

declare(strict_types=1);

namespace App\Registry\Exceptions;

use RuntimeException;

final class InvalidRegistryFile extends RuntimeException
{
    public static function because(string $path, string $reason): self
    {
        return new self(sprintf('Invalid registry file [%s]: %s', $path, $reason));
    }
}
