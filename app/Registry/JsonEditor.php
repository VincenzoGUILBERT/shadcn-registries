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
        ['value' => $offset] = $this->locate($keys);

        $this->json = substr_replace($this->json, self::encode($value), $offset, strlen($this->valueAt($offset)));
    }

    /**
     * Swaps members of an object for others, inserted where the first of them was.
     *
     * @param  list<string>  $path  path of the object
     * @param  non-empty-list<string>  $keys  members to remove
     * @param  array<string, string>  $members  members to insert
     */
    public function swap(array $path, array $keys, array $members): void
    {
        $removed = array_map(fn (string $key): array => $this->locate([...$path, $key]), $keys);
        sort($removed);

        // From the last to the first, so that the remaining offsets stay valid.
        foreach (array_reverse(array_slice($removed, 1)) as ['key' => $key, 'value' => $value]) {
            $start = strlen(rtrim(substr($this->json, 0, $key), " \t\r\n,"));
            $this->json = substr_replace($this->json, '', $start, $value + strlen($this->valueAt($value)) - $start);
        }

        ['key' => $key, 'value' => $value] = $removed[0];
        $before = substr($this->json, 0, $key);
        $whitespace = substr($before, strlen(rtrim($before)));

        $this->json = substr_replace(
            $this->json,
            implode(','.(str_contains($whitespace, "\n") ? $whitespace : ' '), array_map(
                static fn (string $name, string $member): string => self::encode($name).': '.self::encode($member),
                array_keys($members),
                $members,
            )),
            $key,
            $value + strlen($this->valueAt($value)) - $key,
        );
    }

    public function save(): void
    {
        if (file_put_contents($this->path, $this->json, LOCK_EX) === false) {
            throw InvalidRegistryFile::because($this->path, 'the file could not be written.');
        }
    }

    /**
     * @param  list<string>  $keys
     * @return array{key: int, value: int} offsets of the member at the end of the path
     */
    private function locate(array $keys): array
    {
        $member = ['key' => 0, 'value' => (int) strpos($this->json, '{')];

        foreach ($keys as $key) {
            $member = $this->member($member['value'], $key)
                ?? throw InvalidRegistryFile::because($this->path, 'missing `'.implode('.', $keys).'`.');
        }

        return $member;
    }

    /**
     * @param  int  $object  offset of the opening brace
     * @return array{key: int, value: int}|null
     */
    private function member(int $object, string $key): ?array
    {
        $offset = $object + 1;

        while (preg_match('/'.self::GRAMMAR.'\G [\s,]*+ (?<key> (?&string) ) \s*+ : \s*+/x', $this->json, $match, 0, $offset) === 1) {
            $keyOffset = $offset + strspn($this->json, " \t\r\n,", $offset);
            $offset += strlen($match[0]);

            if (json_decode($match['key']) === $key) {
                return ['key' => $keyOffset, 'value' => $offset];
            }

            $offset += strlen($this->valueAt($offset));
        }

        return null;
    }

    private static function encode(string $value): string
    {
        return json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }

    private function valueAt(int $offset): string
    {
        return preg_match('/'.self::GRAMMAR.'\G (?&value)/x', $this->json, $match, 0, $offset) === 1
            ? rtrim($match[0])
            : throw InvalidRegistryFile::because($this->path, "unexpected content at offset {$offset}.");
    }
}
