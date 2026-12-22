<?php

declare(strict_types=1);

namespace App\Registry\Tokens;

use App\Registry\Data\Preset;
use App\Registry\Data\Token;

/**
 * Tokens laid out the way both our stylesheet and shadcn's `cssVars` expect them:
 * `theme` goes to `@theme inline`, `light` to `:root` and `dark` to `.dark`.
 */
final readonly class CssVariables
{
    /**
     * @param  array<string, string>  $theme
     * @param  array<string, string>  $light
     * @param  array<string, string>  $dark
     */
    private function __construct(
        public array $theme,
        public array $light,
        public array $dark,
    ) {}

    /**
     * @param  iterable<Token>  $tokens
     */
    public static function fromTokens(iterable $tokens): self
    {
        $theme = $light = $dark = [];

        foreach ($tokens as $token) {
            $value = $token->value ?? $token->light;

            if ($value === null) {
                continue;
            }

            if ($token->isThemeVariable) {
                $theme[$token->name] = $value;

                continue;
            }

            $light[$token->name] = $value;

            if ($token->dark !== null) {
                $dark[$token->name] = $token->dark;
            }

            if ($token->theme !== null) {
                $theme[substr($token->theme, 2)] = "var(--{$token->name})";
            }
        }

        return new self($theme, $light, $dark);
    }

    /**
     * A mode independent override also replaces the dark value of a token that has one.
     */
    public static function fromPreset(Preset $preset, TokenTable $tokens): self
    {
        $theme = $light = $dark = [];

        foreach ($preset->tokens as $name => $override) {
            $token = $tokens->resolve($name);
            $value = $override['value'] ?? $override['light'] ?? null;
            $darkValue = $override['dark'] ?? ($token?->dark !== null ? $value : null);

            if ($token?->isThemeVariable && $value !== null) {
                $theme[$name] = $value;

                continue;
            }

            if ($value !== null) {
                $light[$name] = $value;
            }

            if ($darkValue !== null) {
                $dark[$name] = $darkValue;
            }
        }

        return new self($theme, $light, $dark);
    }

    /**
     * @return array<string, array<string, string>> only the non-empty groups
     */
    public function toArray(): array
    {
        return array_filter(['theme' => $this->theme, 'light' => $this->light, 'dark' => $this->dark]);
    }
}
