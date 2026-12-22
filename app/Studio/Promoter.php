<?php

declare(strict_types=1);

namespace App\Studio;

use App\Registry\Lint\TokenLinter;
use App\Registry\RegistryRepository;
use App\Registry\Tokens\TokenCompiler;
use App\Studio\Exceptions\StudioException;
use App\Studio\Validation\DraftValidator;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Process\Factory;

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

        foreach ($draft->contents() as $file => $content) {
            $this->files->ensureDirectoryExists(dirname("{$target->path}/{$file}"));
            $this->files->put("{$target->path}/{$file}", str_replace(
                "@/registry/{$draft->alias()}/",
                "@/registry/{$target->name}/",
                $content,
            ));
        }

        $this->format($destinations);
        $this->registries->flush();

        $lint = $this->linter->lint($this->drafts->target($draft))->forItem($draft->item);

        if (! $lint->passed()) {
            $this->files->delete($destinations);
            $this->registries->flush();

            throw new StudioException("The component does not pass the linter in {$target->namespace}: {$lint->violations[0]->message}");
        }

        $this->compiler->write();
        $this->drafts->delete($draft);
    }

    /**
     * Cosmetic: a missing formatter does not prevent the promotion.
     *
     * @param  list<string>  $files
     */
    private function format(array $files): void
    {
        $this->process
            ->path(base_path())
            ->timeout(self::FORMAT_TIMEOUT)
            ->run([base_path('node_modules/.bin/vp'), 'fmt', ...$files]);
    }
}
