<?php

declare(strict_types=1);

namespace App\Studio;

use App\Registry\Data\Item;
use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Registry\RegistryRepository;
use App\Studio\Exceptions\StudioException;

/**
 * What Claude may read about the registries a component can build on.
 */
final readonly class ReferenceLibrary
{
    public function __construct(private RegistryRepository $registries) {}

    /**
     * One line per token: name, type, values and description.
     *
     * Primitive tokens are left out on purpose, components must not use them.
     */
    public function tokens(Registry $registry, ?TokenTier $tier = null, ?string $type = null): string
    {
        $tokens = array_filter(
            $this->registries->visibleTokens($registry)->all(),
            static fn (Token $token): bool => $token->tier !== TokenTier::Primitive
                && ($tier === null || $token->tier === $tier)
                && ($type === null || $token->type === $type),
        );

        return implode("\n", array_map(static function (Token $token): string {
            $line = "- `{$token->name}` {$token->type}";

            // Families with Tailwind utilities; the other tokens are only reachable through `(--name)`.
            $line .= preg_match('/^--(?:color|radius|shadow|font|ease)-/', $token->theme ?? '') === 1 ? ' [utility]' : '';

            return $token->description === null ? $line : "{$line}: {$token->description}";
        }, $tokens)) ?: 'No token matches.';
    }

    /**
     * One line per component, hook or lib: import path, exports and description.
     */
    public function components(Registry $registry): string
    {
        $lines = [];

        foreach ($this->visible($registry) as $visible) {
            foreach ($visible->items as $item) {
                $lines[] = $this->component($visible, $item);
            }
        }

        return implode("\n", array_filter($lines)) ?: 'No component yet.';
    }

    /**
     * @param  string  $path  `<registry>/<directory>/<file>`
     */
    public function read(Registry $registry, string $path): string
    {
        if (preg_match('#^(?<registry>[a-z0-9-]+)/(?<file>(?:(?:ui|demos)/[\w-]+\.tsx|(?:hooks|lib)/[\w-]+\.tsx?|items/[\w-]+\.json|tokens/semantic\.json))$#', $path, $match) !== 1) {
            throw new StudioException("`{$path}` cannot be read. Use `<registry>/ui/<item>.tsx`, `<registry>/demos/<item>.tsx`, `<registry>/items/<item>.json`, `<registry>/hooks/<name>.ts`, `<registry>/lib/<name>.ts` or `<registry>/tokens/semantic.json`.");
        }

        $owner = $this->visible($registry)[$match['registry']]
            ?? throw new StudioException("Registry `{$match['registry']}` is not available. Available: ".implode(', ', array_keys($this->visible($registry))).'.');
        $file = realpath("{$owner->path}/{$match['file']}");

        // Resolved first, so that a symbolic link cannot lead out of the registry.
        if ($file === false || ! str_starts_with($file, realpath($owner->path).'/')) {
            throw new StudioException("`{$path}` does not exist.");
        }

        return (string) file_get_contents($file);
    }

    /**
     * @return array<string, Registry> the registry and those it extends, keyed by name
     */
    public function visible(Registry $registry): array
    {
        return array_column([...$this->registries->ancestors($registry), $registry], null, 'name');
    }

    private function component(Registry $registry, Item $item): string
    {
        $file = $item->files[0]['path'] ?? '';

        if (! is_file("{$registry->path}/{$file}")) {
            return '';
        }

        $content = $this->registries->source("{$registry->path}/{$file}")->content;
        preg_match_all('/^export\s*\{([^}]*)\}/m', $content, $lists);
        preg_match_all('/^export\s+(?:const|(?:async\s+)?function)\s+(\w+)/m', $content, $named);

        $exports = array_filter(array_map(trim(...), [...explode(',', implode(',', $lists[1])), ...$named[1]]));
        $description = $item->description === '' ? '' : ": {$item->description}";

        $module = preg_replace('/\.tsx?$/', '', $file);

        return "- `@/registry/{$registry->name}/{$module}` { ".implode(', ', $exports)." }{$description}";
    }
}
