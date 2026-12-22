<?php

use App\Registry\RegistryRepository;
use App\Studio\Anthropic\AnthropicClient;
use App\Studio\Draft;
use App\Studio\DraftRepository;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Support\Facades\Process;
use Tests\Feature\Studio\FakeAnthropicClient;

/**
 * Prepares writable registries and a local application whose type checks pass.
 */
function useStudio(): string
{
    config(['inertia.testing.ensure_pages_exist' => false, 'studio.example' => 'base/button']);
    test()->withoutVite();
    test()->withoutMiddleware(PreventRequestForgery::class);
    app()->detectEnvironment(fn () => 'local');
    Process::preventStrayProcesses();
    Process::fake();

    return writableRegistries();
}

/**
 * @param  mixed  ...$script  answers of Claude, in order
 */
function fakeClaude(mixed ...$script): FakeAnthropicClient
{
    return app()->instance(AnthropicClient::class, new FakeAnthropicClient($script));
}

function createDraft(string $item = 'glass-stat', string $registry = 'glass', string $model = 'claude-opus-5-6'): Draft
{
    return app(DraftRepository::class)->create(
        app(RegistryRepository::class)->find($registry),
        $item,
        'A stat tile',
        $model,
    );
}

/**
 * @return array<string, array{path: string, content: string}> calls writing a valid component
 */
function componentFiles(Draft $draft, string $class = 'bg-background'): array
{
    $item = $draft->item;

    return [
        'write_file#1' => ['path' => "ui/{$item}.tsx", 'content' => "import { cn } from \"cn\"\n\nfunction Stat() {\n  return <div className={cn(\"rounded-(--{$item}-radius) {$class}\")} />\n}\n\nexport { Stat }"],
        'write_file#2' => ['path' => "items/{$item}.json", 'content' => json_encode([
            'name' => $item,
            'type' => 'registry:ui',
            'title' => 'Stat',
            'description' => 'Shows one figure.',
            'category' => 'layout',
            'tokens' => ["{$item}-radius" => ['type' => 'radius', 'value' => 'var(--radius-md)', 'description' => 'Corners.']],
            'controls' => [['prop' => 'label', 'type' => 'text', 'default' => 'Sales']],
        ])],
        'write_file#3' => ['path' => "demos/{$item}.tsx", 'content' => "import { Stat } from '@/registry/{$draft->alias()}/ui/{$item}';\n\nexport default function Demo() {\n    return <Stat />;\n}"],
    ];
}

function writeComponent(Draft $draft, string $class = 'bg-background'): void
{
    foreach (componentFiles($draft, $class) as ['path' => $path, 'content' => $content]) {
        app(DraftRepository::class)->write($draft, $path, $content."\n");
    }
}

function reloaded(Draft $draft): Draft
{
    return app(DraftRepository::class)->find($draft->id) ?? throw new RuntimeException('The draft is gone.');
}
