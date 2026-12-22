<?php

declare(strict_types=1);

namespace App\Providers;

use App\Studio\Anthropic\AnthropicClient;
use App\Studio\Anthropic\HttpAnthropicClient;
use App\Studio\ComponentGenerator;
use App\Studio\Draft;
use App\Studio\DraftRepository;
use App\Studio\GenerationLimits;
use App\Studio\Promoter;
use App\Studio\PromptBuilder;
use App\Studio\Validation\TypeChecker;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Http\Client\Factory;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

final class StudioServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->scoped(AnthropicClient::class, static fn (Application $app): AnthropicClient => new HttpAnthropicClient(
            $app->make(Factory::class),
            config('studio.anthropic.key'),
            config()->string('studio.anthropic.base_url'),
            config()->string('studio.anthropic.version'),
            config()->integer('studio.anthropic.connect_timeout'),
            config()->integer('studio.anthropic.idle_timeout'),
            config()->integer('studio.anthropic.max_retries'),
        ));

        $this->app->scoped(DraftRepository::class);
        $this->app->when(DraftRepository::class)->needs('$path')
            ->give(static fn (): string => config()->string('registry.path').'/'.Draft::DIRECTORY);

        $this->app->when(PromptBuilder::class)->needs('$path')->giveConfig('studio.prompt_path');
        $this->app->when(PromptBuilder::class)->needs('$conventions')->giveConfig('studio.conventions');
        $this->app->when(PromptBuilder::class)->needs('$example')->giveConfig('studio.example');
        $this->app->when(PromptBuilder::class)->needs('$packages')->giveConfig('studio.packages');

        $this->app->when(TypeChecker::class)->needs('$path')->giveConfig('studio.typecheck.path');
        $this->app->when(TypeChecker::class)->needs('$timeout')->giveConfig('studio.typecheck.timeout');

        $this->app->when(ComponentGenerator::class)->needs('$effort')->giveConfig('studio.effort');
        $this->app->bind(GenerationLimits::class, static fn (): GenerationLimits => new GenerationLimits(
            config()->integer('studio.max_tokens'),
            config()->integer('studio.max_requests'),
            config()->integer('studio.max_output_tokens'),
            config()->integer('studio.max_repairs'),
        ));
    }

    public function boot(): void
    {
        Route::bind('draft', static function (string $id): Draft {
            $draft = app(DraftRepository::class)->find($id);

            if ($draft !== null) {
                return $draft;
            }

            $item = app(Promoter::class)->destination($id);

            abort_if($item === null, 404, "Draft {$id} does not exist.");
            abort(to_route('items.show', $item));
        });
    }
}
