<?php

declare(strict_types=1);

namespace App\Providers;

use App\Registry\Data\Registry;
use App\Registry\Lint\LintReports;
use App\Registry\Lint\LiteralDetector;
use App\Registry\Lint\SourceLinter;
use App\Registry\Lint\TokenLinter;
use App\Registry\Lint\TokenRules;
use App\Registry\RegistryRepository;
use App\Registry\Scaffolder;
use App\Registry\Schema\RegistrySchemas;
use App\Registry\Source\DependencyResolver;
use App\Registry\Tokens\TokenCompiler;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class RegistryServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->scoped(RegistryRepository::class, static fn (): RegistryRepository => new RegistryRepository(
            config()->string('registry.path'),
        ));

        $this->app->scoped(TokenCompiler::class, static fn (Application $app): TokenCompiler => new TokenCompiler(
            $app->make(RegistryRepository::class),
            config()->string('registry.css_output'),
        ));

        $this->app->scoped(RegistrySchemas::class, static fn (): RegistrySchemas => new RegistrySchemas(
            config()->string('registry.schema_path'),
        ));

        $this->app->scoped(Scaffolder::class, static fn (Application $app): Scaffolder => new Scaffolder(
            $app->make(RegistryRepository::class),
            config()->string('registry.path'),
            config()->string('registry.stub_path'),
        ));

        $this->registerLinter();
    }

    public function boot(): void
    {
        Route::bind('registry', static fn (string $name): Registry => app(RegistryRepository::class)->find($name)
            ?? abort(404, "Registry {$name} does not exist."));
    }

    private function registerLinter(): void
    {
        $this->app->scoped(LiteralDetector::class, static fn (): LiteralDetector => new LiteralDetector(
            self::strings('registry.lint.forbidden_units'),
            self::strings('registry.lint.named_colors'),
        ));

        $this->app->scoped(SourceLinter::class, static fn (Application $app): SourceLinter => new SourceLinter(
            $app->make(LiteralDetector::class),
            self::strings('registry.lint.palette'),
        ));

        $this->app->scoped(TokenLinter::class, static fn (Application $app): TokenLinter => new TokenLinter(
            $app->make(RegistryRepository::class),
            $app->make(DependencyResolver::class),
            $app->make(SourceLinter::class),
            $app->make(TokenRules::class),
            self::strings('registry.lint.runtime_variables'),
            self::strings('registry.lint.tailwind_variables'),
        ));

        $this->app->scoped(LintReports::class, static fn (Application $app): LintReports => new LintReports(
            $app->make(TokenLinter::class),
            $app->make(RegistryRepository::class),
            Cache::store(config()->string('registry.lint.cache_store')),
            self::strings('registry.lint.app_paths'),
            self::strings('registry.lint.app_stylesheets'),
            serialize(config()->array('registry.lint')),
        ));
    }

    /**
     * @return list<string>
     */
    private static function strings(string $key): array
    {
        return array_map(strval(...), array_values(config()->array($key)));
    }
}
