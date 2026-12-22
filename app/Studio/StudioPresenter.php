<?php

declare(strict_types=1);

namespace App\Studio;

use App\Registry\Data\Registry;
use App\Registry\RegistryPresenter;
use App\Registry\RegistryRepository;
use App\Registry\Tokens\CssVariables;
use App\Studio\Anthropic\AnthropicClient;
use App\Studio\Validation\ItemRules;

/**
 * Shapes the studio into the page props declared in resources/js/types/studio.ts.
 */
final readonly class StudioPresenter
{
    public function __construct(
        private RegistryRepository $registries,
        private RegistryPresenter $presenter,
        private DraftRepository $drafts,
        private ItemRules $itemRules,
        private AnthropicClient $client,
    ) {}

    /**
     * @return array<string, mixed> `StudioSettings`
     */
    public function settings(): array
    {
        return [
            'isConfigured' => $this->client->isConfigured(),
            'defaultModel' => StudioModel::default(),
            'maxRepairs' => config()->integer('studio.max_repairs'),
            'models' => array_map(static fn (StudioModel $model): array => [
                'id' => $model->id,
                'label' => $model->label,
                'description' => $model->description,
            ], array_values(StudioModel::all())),
        ];
    }

    /**
     * @return list<array<string, mixed>> `StudioRegistry[]`
     */
    public function registries(): array
    {
        return array_map(static fn (Registry $registry): array => [
            'name' => $registry->name,
            'namespace' => $registry->namespace,
            'title' => $registry->title,
            'prefix' => $registry->prefix,
            'categories' => $registry->categories,
        ], array_values($this->registries->all()));
    }

    /**
     * @return list<array<string, mixed>> `DraftSummary[]`
     */
    public function drafts(): array
    {
        return array_map($this->summary(...), $this->drafts->all());
    }

    /**
     * @return array<string, mixed> `DraftDetail`
     */
    public function draft(Draft $draft): array
    {
        $contents = $draft->contents();
        $target = $this->registries->find($draft->registry);
        $item = $target !== null && $this->itemRules->isWellFormed($draft, $target)
            ? $this->drafts->asRegistry($draft)->items[$draft->item] ?? null
            : null;
        $css = CssVariables::fromTokens($item->tokens ?? []);

        return [
            ...$this->summary($draft),
            'alias' => $draft->alias(),
            'prompt' => $draft->prompt,
            'usage' => $draft->usage->toArray(),
            'entries' => $draft->entries,
            'files' => array_map(static fn (string $path): array => [
                'path' => $path,
                'content' => $contents[$path] ?? null,
            ], $draft->files()),
            'tokens' => array_map($this->presenter->token(...), $item->tokens ?? []),
            'controls' => $item->controls ?? [],
            'css' => self::rule(':root', $css->light).self::rule('.dark', $css->dark),
            'report' => $draft->report?->toArray(),
            'isReportStale' => $draft->report !== null && $draft->report->files !== $draft->fingerprint(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function summary(Draft $draft): array
    {
        return [
            'id' => $draft->id,
            'registry' => $draft->registry,
            'namespace' => $this->registries->find($draft->registry)->namespace ?? "@{$draft->registry}",
            'item' => $draft->item,
            'title' => $draft->title,
            'model' => StudioModel::all()[$draft->model]->label ?? $draft->model,
            'status' => $draft->status->value,
            'createdAt' => $draft->createdAt->toIso8601String(),
            'updatedAt' => $draft->updatedAt->toIso8601String(),
        ];
    }

    /**
     * @param  array<string, string>  $variables
     */
    private static function rule(string $selector, array $variables): string
    {
        if ($variables === []) {
            return '';
        }

        $declarations = array_map(
            // The result goes into a <style> element.
            static fn (string $name, string $value): string => "--{$name}:".str_replace(['<', '{', '}'], '', $value).';',
            array_keys($variables),
            $variables,
        );

        return $selector.'{'.implode('', $declarations).'}';
    }
}
