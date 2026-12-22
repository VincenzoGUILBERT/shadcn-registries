<?php

declare(strict_types=1);

namespace App\Studio;

use App\Registry\Lint\TokenLinter;
use App\Registry\RegistryRepository;
use App\Registry\Tokens\TokenCompiler;
use App\Studio\Exceptions\StudioException;
use App\Studio\Validation\DraftValidator;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Process\Factory;
use Illuminate\Support\Str;

/**
 * Moves a draft into the registry it was written for.
 */
final readonly class Promoter
{
    private const int FORMAT_TIMEOUT = 60;

    public function __construct(
        private DraftRepository $drafts,
        private DraftValidator $validator,
        private RegistryRepository $registries,
        private TokenLinter $linter,
        private TokenCompiler $compiler,
        private Filesystem $files,
        private Factory $process,
        private Repository $cache,
    ) {}

    /**
     * @throws StudioException when the draft cannot be promoted, in which case nothing has changed
     */
    public function promote(Draft $draft): void
    {
        $target = $this->drafts->target($draft);
        $destinations = array_map(static fn (string $file): string => "{$target->path}/{$file}", $draft->files());

        if (isset($target->items[$draft->item]) || array_any($destinations, static fn (string $file): bool => is_file($file))) {
            throw new StudioException("`{$target->namespace}/{$draft->item}` already exists.");
        }

        $report = $this->validator->validate($draft);
        $this->drafts->save($draft);

        if (! $report->passed()) {
            throw new StudioException('This draft still has errors. Fix them before promoting it.');
        }

        $files = [];

        foreach ($draft->contents() as $file => $content) {
            $files["{$target->path}/{$file}"] = $this->format("{$target->path}/{$file}", str_replace(
                "@/registry/{$draft->alias()}/",
                "@/registry/{$target->name}/",
                $content,
            ));
        }

        // Written once, already formatted: Vite reloads the page when a new file changes.
        foreach ($files as $path => $content) {
            $this->files->ensureDirectoryExists(dirname($path));
            $this->files->put($path, $content);
        }

        $this->registries->flush();

        $lint = $this->linter->lint($this->drafts->target($draft))->forItem($draft->item);

        if (! $lint->passed()) {
            $this->files->delete($destinations);
            $this->registries->flush();

            throw new StudioException("The component does not pass the linter in {$target->namespace}: {$lint->violations[0]->message}");
        }

        $this->compiler->write();
        $this->drafts->delete($draft);
        $this->cache->put(self::cacheKey($draft->id), [$target->name, $draft->item], now()->addDay());
    }

    /**
     * Where a promoted draft went, for pages still showing it: Vite may reload them before they
     * follow the redirection.
     *
     * @return array{string, string}|null registry and item
     */
    public function destination(string $draft): ?array
    {
        return $this->cache->get(self::cacheKey($draft));
    }

    private static function cacheKey(string $draft): string
    {
        return "studio.promoted.{$draft}";
    }

    /**
     * Cosmetic: a missing formatter does not prevent the promotion.
     */
    private function format(string $path, string $content): string
    {
        $result = $this->process
            ->path(base_path())
            ->timeout(self::FORMAT_TIMEOUT)
            ->input($content)
            ->run([base_path('node_modules/.bin/vp'), 'fmt', '--stdin-filepath='.Str::after($path, base_path().'/')]);

        return $result->successful() && $result->output() !== '' ? $result->output() : $content;
    }
}
