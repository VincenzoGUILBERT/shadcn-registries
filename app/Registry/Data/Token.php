<?php

declare(strict_types=1);

namespace App\Registry\Data;

final readonly class Token
{
    public const array TYPES = [
        'color', 'dimension', 'radius', 'shadow', 'duration', 'easing', 'z-index', 'font-family',
        'font-weight', 'font-size', 'line-height', 'opacity', 'blur', 'number', 'other',
    ];

    /**
     * @param  string|null  $theme  Tailwind theme variable the token is exposed as, with its leading `--`
     * @param  bool  $isThemeVariable  whether the token itself is that theme variable, rather than being mapped to it
     */
    public function __construct(
        public string $name,
        public string $registry,
        public TokenTier $tier,
        public string $type,
        public ?string $description,
        public ?string $group,
        public ?string $value,
        public ?string $light,
        public ?string $dark,
        public ?string $item,
        public ?string $theme,
        public bool $isThemeVariable,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(string $name, array $data, string $registry, TokenTier $tier, ?string $item = null): self
    {
        $type = (string) ($data['type'] ?? 'other');
        $theme = $data['theme'] ?? ($tier === TokenTier::Semantic && $type === 'color' ? "--color-{$name}" : false);

        return new self(
            name: $name,
            registry: $registry,
            tier: $tier,
            type: $type,
            description: self::string($data, 'description'),
            group: self::string($data, 'group'),
            value: self::string($data, 'value'),
            light: self::string($data, 'light'),
            dark: self::string($data, 'dark'),
            item: $item,
            theme: match (true) {
                $theme === true => "--{$name}",
                is_string($theme) => $theme,
                default => null,
            },
            isThemeVariable: $theme === true,
        );
    }

    /**
     * @return list<string> names referenced through `var(--x)`, in order of appearance
     */
    public function references(): array
    {
        preg_match_all('/var\(\s*--([\w-]+)/', implode(' ', $this->values()), $matches);

        return array_values(array_unique($matches[1]));
    }

    /**
     * @return array<string, string> the values set, keyed by `value`, `light` or `dark`
     */
    public function values(): array
    {
        return array_filter(
            ['value' => $this->value, 'light' => $this->light, 'dark' => $this->dark],
            static fn (?string $value): bool => $value !== null,
        );
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private static function string(array $data, string $key): ?string
    {
        return isset($data[$key]) && is_scalar($data[$key]) ? (string) $data[$key] : null;
    }
}
