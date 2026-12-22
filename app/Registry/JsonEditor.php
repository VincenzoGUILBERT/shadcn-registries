<?php

declare(strict_types=1);

namespace App\Registry;

use App\Registry\Exceptions\InvalidRegistryFile;

/**
 * Replaces values inside a JSON file without reformatting the rest of it.
 */
final class JsonEditor
{
    private const string GRAMMAR = '(?(DEFINE)
        (?<string> "(?:[^"\\\\]|\\\\.)*+" )
        (?<object> \{ (?: \s* (?&string) \s* : (?&value) ,? )*+ \s* \} )
        (?<array> \[ (?: (?&value) ,? )*+ \s* \] )
        (?<value> \s*+ (?: (?&string) | (?&object) | (?&array) | [^\s,\]}]++ ) \s*+ )
    )';

    private function __construct(
        private readonly string $path,
        private string $json,
    ) {}

    public static function open(string $path): self
    {
        // Rejects malformed files before any of them is edited.
        JsonFile::read($path);

        return new self($path, (string) file_get_contents($path));
    }

    /**
     * @param  list<string>  $keys  path of an existing string value
     */
    public function replace(array $keys, string $value): void
    {
        $offset = (int) strpos($this->json, '{');

        foreach ($keys as $key) {
            $offset = $this->valueOffset($offset, $key)
                ?? throw InvalidRegistryFile::because($this->path, 'missing `'.implode('.', $keys).'`.');
        }

        $this->json = substr_replace(
            $this->json,
            json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            $offset,
            strlen($this->valueAt($offset)),
        );
    }

    public function save(): void
    {
        if (file_put_contents($this->path, $this->json, LOCK_EX) === false) {
            throw InvalidRegistryFile::because($this->path, 'the file could not be written.');
        }
    }

    /**
     * @param  int  $object  offset of the opening brace
     */
    private function valueOffset(int $object, string $key): ?int
    {
        $offset = $object + 1;

        while (preg_match('/'.self::GRAMMAR.'\G [\s,]*+ (?<key> (?&string) ) \s*+ : \s*+/x', $this->json, $match, 0, $offset) === 1) {
            $offset += strlen($match[0]);

            if (json_decode($match['key']) === $key) {
                return $offset;
            }

            $offset += strlen($this->valueAt($offset));
        }

        return null;
    }

    private function valueAt(int $offset): string
    {
        return preg_match('/'.self::GRAMMAR.'\G (?&value)/x', $this->json, $match, 0, $offset) === 1
            ? rtrim($match[0])
            : throw InvalidRegistryFile::because($this->path, "unexpected content at offset {$offset}.");
    }
}
