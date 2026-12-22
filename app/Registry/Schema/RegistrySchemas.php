<?php

declare(strict_types=1);

namespace App\Registry\Schema;

use App\Registry\JsonFile;

/**
 * The official shadcn schemas, vendored in resources/schemas.
 */
final class RegistrySchemas
{
    private const string ITEM_URL = 'https://ui.shadcn.com/schema/registry-item.json';

    private ?JsonSchemaValidator $item = null;

    private ?JsonSchemaValidator $index = null;

    public function __construct(private readonly string $path) {}

    /**
     * @param  array<string, mixed>  $document
     * @return list<string>
     */
    public function validateItem(array $document): array
    {
        $this->item ??= new JsonSchemaValidator(JsonFile::readObject("{$this->path}/registry-item.json"));

        return $this->item->validate(self::decoded($document));
    }

    /**
     * @param  array<string, mixed>  $document
     * @return list<string>
     */
    public function validateIndex(array $document): array
    {
        $this->index ??= new JsonSchemaValidator(
            JsonFile::readObject("{$this->path}/registry.json"),
            [self::ITEM_URL => JsonFile::readObject("{$this->path}/registry-item.json")],
        );

        return $this->index->validate(self::decoded($document));
    }

    /**
     * Validates what consumers receive: the document after its JSON encoding.
     *
     * @param  array<string, mixed>  $document
     */
    private static function decoded(array $document): mixed
    {
        return json_decode(json_encode($document, JSON_THROW_ON_ERROR), flags: JSON_THROW_ON_ERROR);
    }
}
