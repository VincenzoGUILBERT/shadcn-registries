<?php

declare(strict_types=1);

namespace App\Registry\Tokens;

use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Exceptions\InvalidTokenChange;
use App\Registry\JsonEditor;
use App\Registry\RegistryRepository;

/**
 * Writes edited token values back to the JSON file that declares them.
 */
final readonly class TokenWriter
{
    public function __construct(private RegistryRepository $registries) {}

    /**
     * Applies every change, or none when one of them is invalid.
     *
     * @param  list<array{name: string, value?: string|null, light?: string|null, dark?: string|null}>  $changes
     *
     * @throws InvalidTokenChange
     */
    public function apply(Registry $registry, array $changes): void
    {
        $tokens = new TokenTable($registry->allTokens());
        $editors = [];

        foreach ($changes as $index => $change) {
            $token = $tokens->all()[$change['name']]
                ?? throw new InvalidTokenChange($index, "Token --{$change['name']} is not declared by {$registry->namespace}.");

            $values = $this->validatedValues($index, $token, $change);
            $file = $registry->tokenFile($token);
            $editors[$file] ??= JsonEditor::open($file);

            foreach ($values as $mode => $value) {
                $editors[$file]->replace(['tokens', $token->name, $mode], $value);
            }
        }

        foreach ($editors as $editor) {
            $editor->save();
        }

        $this->registries->flush();
    }

    /**
     * @param  array{name: string, value?: string|null, light?: string|null, dark?: string|null}  $change
     * @return array<string, string>
     */
    private function validatedValues(int $index, Token $token, array $change): array
    {
        $values = array_filter(
            ['value' => $change['value'] ?? null, 'light' => $change['light'] ?? null, 'dark' => $change['dark'] ?? null],
            static fn (?string $value): bool => $value !== null,
        );

        if (array_keys($values) !== array_keys($token->values())) {
            throw new InvalidTokenChange($index, $token->value !== null
                ? "Token --{$token->name} is mode independent: provide `value` only."
                : "Token --{$token->name} depends on the mode: provide `light` and `dark`.");
        }

        foreach ($values as $value) {
            if (trim($value) === '' || preg_match('/[;{}\r\n]/', $value) === 1) {
                throw new InvalidTokenChange($index, "The value of --{$token->name} is not a valid CSS value.");
            }
        }

        return $values;
    }
}
