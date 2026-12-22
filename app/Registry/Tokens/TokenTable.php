<?php

declare(strict_types=1);

namespace App\Registry\Tokens;

use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;

/**
 * Name lookup over the tokens visible from a registry.
 */
final readonly class TokenTable
{
    /** @var array<string, Token> */
    private array $byName;

    /** @var array<string, Token> keyed by theme variable, without the leading `--` */
    private array $byThemeVariable;

    /**
     * @param  iterable<Token>  $tokens  later declarations win
     */
    public function __construct(iterable $tokens)
    {
        $byName = $byThemeVariable = [];

        foreach ($tokens as $token) {
            $byName[$token->name] = $token;

            if ($token->theme !== null) {
                $byThemeVariable[substr($token->theme, 2)] = $token;
            }
        }

        $this->byName = $byName;
        $this->byThemeVariable = $byThemeVariable;
    }

    /**
     * @return array<string, Token>
     */
    public function all(): array
    {
        return $this->byName;
    }

    /**
     * Finds the token behind a custom property: its own name or the theme variable it is mapped to.
     */
    public function resolve(string $variable): ?Token
    {
        return $this->byName[$variable] ?? $this->byThemeVariable[$variable] ?? null;
    }

    public function forThemeVariable(string $variable): ?Token
    {
        return $this->byThemeVariable[$variable] ?? null;
    }

    /**
     * Finds the semantic token of a type whose light value ends up closest to a number.
     *
     * @param  float  $number  milliseconds for durations
     */
    public function nearestSemantic(string $type, float $number): ?Token
    {
        $nearest = null;
        $shortest = INF;

        foreach ($this->byName as $token) {
            $isCandidate = $token->tier === TokenTier::Semantic && $token->type === $type
                && preg_match('/^(-?(?:\d*\.)?\d+)(ms|s)?$/', $this->literal($token) ?? '', $match) === 1;

            if (! $isCandidate) {
                continue;
            }

            $distance = abs((float) $match[1] * (($match[2] ?? '') === 's' ? 1000 : 1) - $number);

            if ($distance < $shortest) {
                $shortest = $distance;
                $nearest = $token;
            }
        }

        return $nearest;
    }

    private function literal(Token $token, int $depth = 0): ?string
    {
        $value = trim($token->value ?? $token->light ?? '');

        if ($depth > 8 || preg_match('/^var\(\s*--([\w-]+)\s*\)$/', $value, $match) !== 1) {
            return $value;
        }

        $target = $this->resolve($match[1]);

        return $target === null ? null : $this->literal($target, $depth + 1);
    }
}
