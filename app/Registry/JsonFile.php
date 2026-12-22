<?php

declare(strict_types=1);

namespace App\Registry;

use App\Registry\Exceptions\InvalidRegistryFile;
use JsonException;
use stdClass;

final class JsonFile
{
    /**
     * @return array<string, mixed> empty when the file does not exist
     */
    public static function read(string $path): array
    {
        return is_file($path) ? self::decode($path, true) : [];
    }

    /**
     * Keeps objects as stdClass, telling `{}` and `[]` apart.
     */
    public static function readObject(string $path): stdClass
    {
        return (object) self::decode($path, false);
    }

    private static function decode(string $path, bool $associative): mixed
    {
        try {
            $data = json_decode((string) file_get_contents($path), $associative, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException $exception) {
            throw InvalidRegistryFile::because($path, $exception->getMessage());
        }

        if (! is_array($data) && ! $data instanceof stdClass) {
            throw InvalidRegistryFile::because($path, 'expected a JSON object at the root.');
        }

        return $data;
    }
}
