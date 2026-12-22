<?php

declare(strict_types=1);

namespace App\Registry\Tokens;

use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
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

            $this->write($editors[$file], $token, $values);
        }

        foreach ($editors as $editor) {
            $editor->save();
        }

        $this->registries->flush();
    }

    /**
     * @param  array<string, string>  $values
     */
    private function write(JsonEditor $editor, Token $token, array $values): void
    {
        $current = array_keys($token->values());

        if ($current !== [] && $current !== array_keys($values)) {
            $editor->swap(['tokens', $token->name], $current, $values);

            return;
        }

        foreach ($values as $mode => $value) {
            $editor->replace(['tokens', $token->name, $mode], $value);
        }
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

        if (! in_array(array_keys($values), [['value'], ['light', 'dark']], true)) {
            throw new InvalidTokenChange($index, "Provide either `value`, or both `light` and `dark` for --{$token->name}.");
        }

        if (! isset($values['value']) && ($token->tier === TokenTier::Primitive || $token->isThemeVariable)) {
            throw new InvalidTokenChange($index, "Token --{$token->name} cannot depend on the mode: provide `value` only.");
        }

        foreach ($values as $value) {
            if (trim($value) === '' || preg_match('/[;{}\r\n]/', $value) === 1) {
                throw new InvalidTokenChange($index, "The value of --{$token->name} is not a valid CSS value.");
            }
        }

        return $values;
    }
}
