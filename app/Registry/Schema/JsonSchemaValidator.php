<?php

declare(strict_types=1);

namespace App\Registry\Schema;

use InvalidArgumentException;
use stdClass;

/**
 * Validates decoded JSON (objects as stdClass) against the subset of JSON Schema draft-07
 * used by the shadcn schemas.
 */
final readonly class JsonSchemaValidator
{
    /**
     * @param  stdClass  $schema  root schema
     * @param  array<string, stdClass>  $documents  other root schemas, keyed by the URL they are referenced with
     */
    public function __construct(
        private stdClass $schema,
        private array $documents = [],
    ) {}

    /**
     * @return list<string> one message per violation, prefixed with the path of the value
     */
    public function validate(mixed $data): array
    {
        return $this->check($data, $this->schema, $this->schema, '$');
    }

    /**
     * @param  stdClass  $root  document against which local references are resolved
     * @return list<string>
     */
    private function check(mixed $data, mixed $schema, stdClass $root, string $path): array
    {
        if (is_bool($schema)) {
            return $schema ? [] : ["{$path}: is not allowed."];
        }

        if (! $schema instanceof stdClass) {
            throw new InvalidArgumentException("Invalid schema at {$path}.");
        }

        if (isset($schema->{'$ref'})) {
            return $this->checkReference($data, $schema->{'$ref'}, $root, $path);
        }

        return [
            ...$this->checkValue($data, $schema, $path),
            ...is_string($data) ? $this->checkString($data, $schema, $path) : [],
            ...is_array($data) ? $this->checkArray($data, $schema, $root, $path) : [],
            ...$data instanceof stdClass ? $this->checkObject($data, $schema, $root, $path) : [],
            ...$this->checkCombinators($data, $schema, $root, $path),
        ];
    }

    /**
     * @return list<string>
     */
    private function checkReference(mixed $data, string $reference, stdClass $root, string $path): array
    {
        [$document, $pointer] = [...explode('#', $reference, 2), ''];

        if ($document !== '') {
            $root = $this->documents[$document] ?? throw new InvalidArgumentException("Unknown schema {$document}.");
        }

        $target = $root;

        foreach (array_filter(explode('/', $pointer), static fn (string $key): bool => $key !== '') as $key) {
            $target = $target->{strtr($key, ['~1' => '/', '~0' => '~'])}
                ?? throw new InvalidArgumentException("Unknown schema reference {$reference}.");
        }

        return $this->check($data, $target, $root, $path);
    }

    /**
     * @return list<string>
     */
    private function checkValue(mixed $data, stdClass $schema, string $path): array
    {
        $errors = [];

        if (isset($schema->type) && ! array_any((array) $schema->type, static fn (string $type): bool => self::isType($data, $type))) {
            $errors[] = "{$path}: must be of type ".implode('|', (array) $schema->type).'.';
        }

        if (isset($schema->enum) && ! array_any($schema->enum, static fn (mixed $value): bool => $value == $data && gettype($value) === gettype($data))) {
            $errors[] = "{$path}: must be one of ".json_encode($schema->enum, JSON_UNESCAPED_SLASHES).'.';
        }

        if (property_exists($schema, 'const') && ($schema->const != $data || gettype($schema->const) !== gettype($data))) {
            $errors[] = "{$path}: must be ".json_encode($schema->const, JSON_UNESCAPED_SLASHES).'.';
        }

        return $errors;
    }

    private static function isType(mixed $data, string $type): bool
    {
        return match ($type) {
            'object' => $data instanceof stdClass,
            'array' => is_array($data),
            'string' => is_string($data),
            'boolean' => is_bool($data),
            'null' => $data === null,
            'integer' => is_int($data) || (is_float($data) && floor($data) === $data),
            'number' => is_int($data) || is_float($data),
            default => throw new InvalidArgumentException("Unknown type {$type}."),
        };
    }

    /**
     * @return list<string>
     */
    private function checkString(string $data, stdClass $schema, string $path): array
    {
        return isset($schema->pattern) && preg_match('~'.str_replace('~', '\~', $schema->pattern).'~u', $data) !== 1
            ? ["{$path}: must match {$schema->pattern}."]
            : [];
    }

    /**
     * @param  array<mixed>  $data
     * @return list<string>
     */
    private function checkArray(array $data, stdClass $schema, stdClass $root, string $path): array
    {
        if (! isset($schema->items)) {
            return [];
        }

        $errors = [];

        foreach ($data as $index => $value) {
            $errors = [...$errors, ...$this->check($value, $schema->items, $root, "{$path}[{$index}]")];
        }

        return $errors;
    }

    /**
     * @return list<string>
     */
    private function checkObject(stdClass $data, stdClass $schema, stdClass $root, string $path): array
    {
        $errors = [];

        foreach ($schema->required ?? [] as $key) {
            if (! property_exists($data, $key)) {
                $errors[] = "{$path}: is missing `{$key}`.";
            }
        }

        $properties = $schema->properties ?? new stdClass;

        foreach (get_object_vars($data) as $key => $value) {
            $rule = $properties->{$key} ?? $schema->additionalProperties ?? true;
            $errors = [...$errors, ...$this->check($value, $rule, $root, "{$path}.{$key}")];
        }

        return $errors;
    }

    /**
     * @return list<string>
     */
    private function checkCombinators(mixed $data, stdClass $schema, stdClass $root, string $path): array
    {
        $errors = [];
        $passes = fn (mixed $candidate): bool => $this->check($data, $candidate, $root, $path) === [];

        foreach ($schema->allOf ?? [] as $candidate) {
            $errors = [...$errors, ...$this->check($data, $candidate, $root, $path)];
        }

        if (isset($schema->anyOf) && ! array_any($schema->anyOf, $passes)) {
            $errors[] = "{$path}: must match at least one of the allowed schemas.";
        }

        if (isset($schema->oneOf) && count(array_filter($schema->oneOf, $passes)) !== 1) {
            $errors[] = "{$path}: must match exactly one of the allowed schemas.";
        }

        if (isset($schema->not) && $passes($schema->not)) {
            $errors[] = "{$path}: matches a forbidden schema.";
        }

        if (isset($schema->if)) {
            $branch = $passes($schema->if) ? $schema->then ?? true : $schema->else ?? true;
            $errors = [...$errors, ...$this->check($data, $branch, $root, $path)];
        }

        return $errors;
    }
}
