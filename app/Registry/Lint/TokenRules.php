<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Data\Item;
use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Registry\RegistryRepository;
use App\Registry\Source\ItemSource;
use App\Registry\Source\SourceFile;
use App\Registry\Tokens\TokenTable;
use Illuminate\Support\Str;

/**
 * Structural rules on the JSON files of a registry.
 */
final readonly class TokenRules
{
    public function __construct(
        private RegistryRepository $registries,
        private LiteralDetector $literals,
    ) {}

    /**
     * Rules on tokens/primitive.json, tokens/semantic.json and themes/*.json.
     *
     * @param  TokenTable  $inherited  tokens of the extended registries
     * @return list<LintViolation>
     */
    public function lintShared(Registry $registry, LintScope $scope, TokenTable $inherited): array
    {
        $violations = [];

        foreach ([TokenTier::Primitive, TokenTier::Semantic] as $tier) {
            $tokens = array_filter($registry->tokens, static fn (Token $token): bool => $token->tier === $tier);

            if ($tokens !== []) {
                $source = $this->registries->source("{$registry->path}/tokens/{$tier->value}.json");
                $collector = new ViolationCollector($source);

                foreach ($tokens as $token) {
                    $this->checkToken($token, $this->locate($source, $token->name), $scope, $inherited, $collector);
                }

                $violations = [...$violations, ...$collector->all()];
            }
        }

        return [...$violations, ...$this->lintPresets($registry, $scope)];
    }

    /**
     * Rules on items/<item>.json, and on the item as a whole.
     *
     * @param  list<ItemSource>  $files  sources shipped with the item
     * @return list<LintViolation>
     */
    public function lintItem(Registry $registry, Item $item, array $files, LintScope $scope, TokenTable $inherited): array
    {
        $json = $registry->itemFile($item->name);
        $source = $this->registries->source(is_file($json) ? $json : "{$registry->path}/{$item->files[0]['path']}");
        $violations = new ViolationCollector($source);

        // React wants hooks to start with `use`.
        $prefix = ($item->type === 'registry:hook' ? 'use-' : '').$registry->prefix;

        if (! str_starts_with($item->name, $prefix)) {
            $violations->error('prefix', 0, $item->name,
                "Items of {$registry->namespace} must start with `{$prefix}`.",
                'Rename it to `'.$prefix.Str::chopStart($item->name, 'use-').'`.');
        }

        foreach ($item->files as $file) {
            if (! is_file("{$registry->path}/{$file['path']}")) {
                $violations->error('missing-file', $this->locate($source, 'files'), $file['path'],
                    "`{$file['path']}` does not exist.");
            }
        }

        $used = $this->usedTokens($item, $files);

        foreach ($item->tokens as $token) {
            $offset = $this->locate($source, $token->name);
            $this->checkToken($token, $offset, $scope, $inherited, $violations);

            if (! str_starts_with($token->name, "{$item->name}-")) {
                $violations->error('tier3-naming', $offset, $token->name,
                    "Component tokens of `{$item->name}` must start with `{$item->name}-`.",
                    "Rename it to `{$item->name}-{$token->name}`.");
            }

            if (! isset($used[$token->name])) {
                $violations->warning('unused-token', $offset, $token->name,
                    "`--{$token->name}` is never used by `{$item->name}`.",
                    'Use it in the component or remove it.');
            }
        }

        return $violations->all();
    }

    private function checkToken(Token $token, int $offset, LintScope $scope, TokenTable $inherited, ViolationCollector $violations): void
    {
        $this->checkShape($token, $offset, $scope, $inherited, $violations);

        foreach ($token->references() as $name) {
            $target = $scope->tokens->resolve($name);

            if ($target === null && ! $scope->isBuiltIn($name)) {
                $similar = $scope->similarTo($name);

                $violations->error('dangling-reference', $offset, "var(--{$name})",
                    "`--{$token->name}` references `--{$name}`, which is not declared.",
                    $similar === null ? null : "Did you mean `--{$similar}`?");
            }

            if ($target?->tier === TokenTier::Primitive && $token->tier === TokenTier::Component) {
                $violations->error('tier3-references', $offset, "var(--{$name})",
                    "Component token `--{$token->name}` references the primitive `--{$name}`.",
                    'Reference a semantic token instead.');
            }
        }

        if ($token->tier === TokenTier::Primitive) {
            return;
        }

        $css = implode(' ', $token->values());
        // Deriving a shade from a token is what token files are for, unlike component classes.
        $rawColors = array_filter(
            $this->literals->colors($css),
            static fn (array $color): bool => preg_match('/\(\s*from\s+var\(/', $color['text']) !== 1,
        );
        $colors = [...$rawColors, ...$token->type === 'color' ? $this->literals->namedColors($css) : []];

        if ($colors !== []) {
            $token->tier === TokenTier::Component
                ? $violations->error('tier3-references', $offset, $css,
                    "Component token `--{$token->name}` contains the raw colour `{$colors[0]['text']}`.",
                    'Reference a semantic token instead.')
                : $violations->warning('tier2-literal', $offset, $css,
                    "Semantic token `--{$token->name}` contains the raw colour `{$colors[0]['text']}`.",
                    'Move the colour to tokens/primitive.json and reference it.');

            return;
        }

        $dimensions = $token->tier === TokenTier::Component ? $this->literals->dimensions($css) : [];

        if ($dimensions !== []) {
            $violations->warning('tier3-references', $offset, $css,
                "Component token `--{$token->name}` contains the literal `{$dimensions[0]['text']}`.",
                'Reference a semantic token when one fits.');
        }
    }

    private function checkShape(Token $token, int $offset, LintScope $scope, TokenTable $inherited, ViolationCollector $violations): void
    {
        $modes = array_keys($token->values());
        $parent = $inherited->all()[$token->name] ?? null;
        $visible = $scope->tokens->all()[$token->name] ?? $token;

        $problem = match (true) {
            $modes !== ['value'] && $modes !== ['light', 'dark'] => 'must have either `value`, or both `light` and `dark`',
            $modes !== ['value'] && $token->tier === TokenTier::Primitive => 'is a primitive and cannot depend on the mode',
            $modes !== ['value'] && $token->isThemeVariable => 'is a theme variable and cannot depend on the mode: map it with `"theme": "--…"` instead',
            ! in_array($token->type, Token::TYPES, true) => "has the unknown type `{$token->type}`",
            $parent !== null => "is already declared by the extended registry `{$parent->registry}`",
            [$visible->tier, $visible->item] !== [$token->tier, $token->item] => 'is declared twice',
            default => null,
        };

        if ($problem !== null) {
            $violations->error('invalid-token', $offset, $token->name, "`--{$token->name}` {$problem}.");
        }
    }

    /**
     * @return list<LintViolation>
     */
    private function lintPresets(Registry $registry, LintScope $scope): array
    {
        $violations = [];

        foreach ($registry->presets as $preset) {
            $source = $this->registries->source("{$registry->path}/themes/{$preset->name}.json");
            $collector = new ViolationCollector($source);

            foreach ($preset->tokens as $name => $override) {
                $offset = $this->locate($source, $name);
                $token = $scope->tokens->all()[$name] ?? null;

                if ($token === null || $token->tier === TokenTier::Component) {
                    $collector->error('dangling-reference', $offset, $name,
                        "Preset `{$preset->name}` overrides `--{$name}`, which is not a primitive or semantic token.");
                } elseif ($token->isThemeVariable) {
                    $collector->warning('invalid-token', $offset, $name,
                        "Overriding `--{$name}` has no effect on utilities: Tailwind inlines theme variables.",
                        'Override the token it references instead.');
                }

                preg_match_all('/var\(\s*--([\w-]+)/', implode(' ', $override), $references);

                foreach ($references[1] as $reference) {
                    if ($scope->tokens->resolve($reference) === null && ! $scope->isBuiltIn($reference)) {
                        $collector->error('dangling-reference', $offset, "var(--{$reference})",
                            "Preset `{$preset->name}` references `--{$reference}`, which is not declared.");
                    }
                }
            }

            $violations = [...$violations, ...$collector->all()];
        }

        return $violations;
    }

    /**
     * Component tokens read by the item's files, directly or through another of its tokens.
     *
     * @param  list<ItemSource>  $files
     * @return array<string, true>
     */
    private function usedTokens(Item $item, array $files): array
    {
        $tokens = new TokenTable($item->tokens);
        $used = [];
        $queue = array_filter(
            $item->tokens,
            static fn (Token $token): bool => array_any($files, static fn (ItemSource $file): bool => $file->source->uses($token)),
        );

        while (($token = array_shift($queue)) !== null) {
            if (isset($used[$token->name])) {
                continue;
            }

            $used[$token->name] = true;
            $queue = [...$queue, ...array_filter(array_map($tokens->resolve(...), $token->references()))];
        }

        return $used;
    }

    private function locate(SourceFile $source, string $key): int
    {
        return preg_match('/"'.preg_quote($key, '/').'"\s*:/', $source->content, $match, PREG_OFFSET_CAPTURE) === 1
            ? $match[0][1]
            : 0;
    }
}
