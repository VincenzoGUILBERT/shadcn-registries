<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Data\Registry;
use App\Registry\RegistryRepository;
use FilesystemIterator;
use Illuminate\Contracts\Cache\Repository as Cache;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SplFileInfo;

/**
 * Lint reports, recomputed only when a file they depend on changes.
 *
 * @phpstan-import-type ViolationArray from LintViolation
 */
final class LintReports
{
    /** @var array<string, RegistryLintReport> */
    private array $reports = [];

    /**
     * @param  list<string>  $appPaths
     * @param  list<string>  $appStylesheets
     * @param  string  $configuration  identifies the rule configuration
     */
    public function __construct(
        private readonly TokenLinter $linter,
        private readonly RegistryRepository $registries,
        private readonly Cache $cache,
        private readonly array $appPaths,
        private readonly array $appStylesheets,
        private readonly string $configuration,
    ) {}

    /**
     * @return list<RegistryLintReport> every registry, then the application UI
     */
    public function all(): array
    {
        return [...array_map($this->forRegistry(...), array_values($this->registries->all())), $this->forApp()];
    }

    public function forRegistry(Registry $registry): RegistryLintReport
    {
        $directories = array_map(
            static fn (Registry $visible): string => $visible->path,
            [...$this->registries->ancestors($registry), $registry],
        );

        return $this->remember($registry->name, $directories, fn (): RegistryLintReport => $this->linter->lint($registry));
    }

    public function forApp(): RegistryLintReport
    {
        $directories = array_map(static fn (Registry $registry): string => $registry->path, array_values($this->registries->all()));

        return $this->remember(
            TokenLinter::APP_SCOPE,
            [...$directories, ...$this->appPaths, ...$this->appStylesheets],
            fn (): RegistryLintReport => $this->linter->lintApp($this->appPaths, $this->appStylesheets),
        );
    }

    /**
     * @param  list<string>  $paths  files and directories the report depends on
     * @param  callable(): RegistryLintReport  $lint
     */
    private function remember(string $scope, array $paths, callable $lint): RegistryLintReport
    {
        if (isset($this->reports[$scope])) {
            return $this->reports[$scope];
        }

        $key = 'registry-lint:'.$scope;
        $fingerprint = $this->fingerprint($paths);

        /** @var array{fingerprint: string, violations: list<ViolationArray>, items: array<string, list<ViolationArray>>}|null $cached */
        $cached = $this->cache->get($key);

        if ($cached !== null && $cached['fingerprint'] === $fingerprint) {
            return $this->reports[$scope] = RegistryLintReport::fromCache($scope, $cached);
        }

        $report = $lint();
        $this->cache->forever($key, ['fingerprint' => $fingerprint, ...$report->toCache()]);

        return $this->reports[$scope] = $report;
    }

    /**
     * @param  list<string>  $paths
     */
    private function fingerprint(array $paths): string
    {
        $state = [$this->configuration];

        // The rules themselves are part of the state, so that editing them invalidates the reports.
        foreach ([...$paths, dirname(__DIR__)] as $path) {
            $files = is_dir($path)
                ? new RecursiveIteratorIterator(new RecursiveDirectoryIterator($path, FilesystemIterator::SKIP_DOTS))
                : (is_file($path) ? [new SplFileInfo($path)] : []);

            foreach ($files as $file) {
                if ($file instanceof SplFileInfo) {
                    $state[] = "{$file->getPathname()}:{$file->getMTime()}:{$file->getSize()}";
                }
            }
        }

        sort($state);

        return hash('xxh128', implode("\n", $state));
    }
}
