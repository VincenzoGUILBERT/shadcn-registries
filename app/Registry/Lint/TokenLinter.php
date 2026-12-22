<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Data\Registry;
use App\Registry\RegistryRepository;
use App\Registry\Source\DependencyResolver;
use App\Registry\Source\ItemSource;
use App\Registry\Tokens\TokenTable;
use FilesystemIterator;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SplFileInfo;

/**
 * Enforces that every design value comes from a token.
 */
final readonly class TokenLinter
{
    public const string APP_SCOPE = 'app';

    /**
     * @param  list<string>  $runtimeVariables
     * @param  list<string>  $tailwindVariables
     */
    public function __construct(
        private RegistryRepository $registries,
        private DependencyResolver $dependencies,
        private SourceLinter $sources,
        private TokenRules $tokens,
        private array $runtimeVariables,
        private array $tailwindVariables,
    ) {}

    public function lint(Registry $registry): RegistryLintReport
    {
        $ancestors = $this->registries->ancestors($registry);
        $tokens = $this->registries->visibleTokens($registry);
        $scope = new LintScope(
            $tokens,
            [...$this->runtimeVariables, ...$this->tailwindVariables],
            [$registry->name, ...array_column($ancestors, 'name')],
        );
        // Tokens are resolved on `:root`, where runtime variables do not exist.
        $tokenScope = new LintScope($tokens, $this->tailwindVariables);
        $inherited = new TokenTable(array_merge(...array_map(
            static fn (Registry $ancestor): array => $ancestor->allTokens(),
            $ancestors,
        )));

        $byFile = [];

        foreach (self::sourcesIn($registry->path, ['ui', 'hooks', 'lib', 'demos']) as $path) {
            $byFile[$path] = $this->sources->lint($this->registries->source($path), $scope);
        }

        $all = [...$this->tokens->lintShared($registry, $tokenScope, $inherited), ...array_merge(...array_values($byFile))];
        $items = [];

        foreach ($registry->items as $item) {
            $files = $this->dependencies->resolve($registry, $item)->files;
            $structural = $this->tokens->lintItem($registry, $item, $files, $tokenScope, $inherited);
            $all = [...$all, ...$structural];
            $items[$item->name] = new LintReport([
                ...$structural,
                ...array_merge(...array_map(
                    static fn (string $path): array => $byFile[$path] ?? [],
                    [
                        ...array_map(static fn (ItemSource $file): string => $file->source->path, $files),
                        $registry->demoFile($item->name),
                    ],
                )),
            ]);
        }

        return new RegistryLintReport($registry->name, new LintReport($all), $items);
    }

    /**
     * Lints the application UI against the tokens of every registry.
     *
     * @param  list<string>  $directories
     * @param  list<string>  $stylesheets  files declaring variables specific to the application
     */
    public function lintApp(array $directories, array $stylesheets): RegistryLintReport
    {
        $scope = new LintScope($this->registries->allTokens(), [
            ...$this->runtimeVariables,
            ...$this->tailwindVariables,
            ...$this->declaredVariables($stylesheets),
        ]);
        $violations = [];

        foreach ($directories as $directory) {
            foreach (self::sourcesIn(dirname($directory), [basename($directory)]) as $path) {
                $violations[] = $this->sources->lint($this->registries->source($path), $scope);
            }
        }

        return new RegistryLintReport(self::APP_SCOPE, new LintReport(array_merge(...$violations)));
    }

    /**
     * @param  list<string>  $directories  relative to the root
     * @return list<string> TypeScript sources, recursively
     */
    public static function sourcesIn(string $root, array $directories): array
    {
        $files = [];

        foreach ($directories as $directory) {
            if (is_dir("{$root}/{$directory}")) {
                $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator("{$root}/{$directory}", FilesystemIterator::SKIP_DOTS));

                foreach ($iterator as $file) {
                    if ($file instanceof SplFileInfo && preg_match('/\.tsx?$/', $file->getFilename()) === 1) {
                        $files[] = $file->getPathname();
                    }
                }
            }
        }

        sort($files);

        return $files;
    }

    /**
     * @param  list<string>  $stylesheets
     * @return list<string>
     */
    private function declaredVariables(array $stylesheets): array
    {
        $css = implode("\n", array_map(
            static fn (string $path): string => is_file($path) ? (string) file_get_contents($path) : '',
            $stylesheets,
        ));

        preg_match_all('/(?:^|[;{\s])--([\w-]+)\s*:/', $css, $matches);

        return $matches[1];
    }
}
