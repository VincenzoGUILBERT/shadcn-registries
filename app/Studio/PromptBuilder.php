<?php

declare(strict_types=1);

namespace App\Studio;

use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Registry\RegistryRepository;
use App\Studio\Validation\ValidationReport;
use RuntimeException;

/**
 * Assembles what Claude reads from the templates of resources/prompts/studio, and from the
 * conventions documented for human authors.
 */
final readonly class PromptBuilder
{
    /**
     * @param  string  $conventions  docs/token-conventions.md
     * @param  string  $example  item shown as a finished component, as `registry/item`
     * @param  list<string>  $packages  npm packages a component may import
     */
    public function __construct(
        private RegistryRepository $registries,
        private ReferenceLibrary $library,
        private string $path,
        private string $conventions,
        private string $example,
        private array $packages,
    ) {}

    /**
     * Depends on the target registry only: drafts of a registry share it, and its cache entry.
     */
    public function system(Registry $registry): string
    {
        return $this->render('system', [
            'conventions' => trim(self::read($this->conventions)),
            'packages' => implode(', ', array_map(static fn (string $package): string => "`{$package}`", $this->packages)),
            'types' => implode(', ', Token::TYPES),
            'tokens' => $this->library->tokens($registry, TokenTier::Semantic),
            'components' => $this->library->components($registry),
            'example' => $this->example(),
        ]);
    }

    public function brief(Draft $draft, Registry $registry, string $request): string
    {
        return $this->render('brief', [
            'draft' => $draft->id,
            'item' => $draft->item,
            'registry' => $registry->name,
            'categories' => implode(', ', $registry->categories),
            'request' => $request,
        ]);
    }

    public function filesChanged(Draft $draft): string
    {
        $files = [];

        foreach ($draft->contents() as $path => $content) {
            $files[] = "`{$path}`\n\n````\n{$content}````";
        }

        return $this->render('files-changed', ['files' => implode("\n\n", $files) ?: 'All files were deleted.']);
    }

    public function repair(ValidationReport $report): string
    {
        return $this->render('repair', ['report' => $report->describe()]);
    }

    private function example(): string
    {
        [$name, $item] = explode('/', $this->example);
        $registry = $this->registries->find($name);

        if ($registry === null) {
            return '';
        }

        $files = ["{$registry->path}/ui/{$item}.tsx", $registry->itemFile($item), $registry->demoFile($item)];

        if (! array_all($files, static fn (string $file): bool => is_file($file))) {
            return '';
        }

        [$ui, $json, $demo] = array_map(static fn (string $file): string => trim((string) file_get_contents($file)), $files);

        return $this->render('example', [
            'item' => $item,
            'registry' => $name,
            'ui' => $ui,
            'json' => $json,
            'demo' => str_replace("@/registry/{$name}/ui/{$item}'", '@/registry/'.Draft::DIRECTORY."/<draft id>/ui/{$item}'", $demo),
        ]);
    }

    /**
     * @param  array<string, string>  $values
     */
    private function render(string $template, array $values): string
    {
        // One pass, so that placeholders inside the values are left alone.
        return trim(strtr(self::read("{$this->path}/{$template}.md"), array_combine(
            array_map(static fn (string $key): string => "{{ {$key} }}", array_keys($values)),
            $values,
        )));
    }

    private static function read(string $file): string
    {
        return is_file($file) ? (string) file_get_contents($file) : throw new RuntimeException("Missing prompt file {$file}.");
    }
}
