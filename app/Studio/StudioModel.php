<?php

declare(strict_types=1);

namespace App\Studio;

/**
 * A model offered by the studio.
 */
final readonly class StudioModel
{
    /**
     * @param  bool  $hasFallback  whether the API can retry a declined request on another model
     * @param  bool  $hasUpdates  whether the notes written between tool calls can be returned
     */
    public function __construct(
        public string $id,
        public string $label,
        public string $description,
        public bool $hasFallback,
        public bool $hasUpdates,
    ) {}

    /**
     * @return array<string, self> keyed by id
     */
    public static function all(): array
    {
        $models = [];

        foreach (config()->array('studio.models') as $id => $model) {
            $models[(string) $id] = new self((string) $id, $model['label'], $model['description'], $model['fallback'], $model['updates']);
        }

        return $models;
    }

    /**
     * STUDIO_MODEL, or the first model of the list when it names an unknown one.
     */
    public static function default(): string
    {
        $default = config()->string('studio.default_model');

        return isset(self::all()[$default]) ? $default : (string) array_key_first(self::all());
    }

    /**
     * @return array<string, mixed> settings of a request that depend on the model
     */
    public function parameters(): array
    {
        return [
            'model' => $this->id,
            // Reasoning stays hidden, notes between tool calls are returned as text.
            'thinking' => ['type' => 'adaptive', ...$this->hasUpdates ? ['display' => 'updates'] : []],
            ...$this->hasFallback ? ['fallbacks' => 'default'] : [],
        ];
    }

    /**
     * @return list<string>
     */
    public function betas(): array
    {
        return [
            ...$this->hasFallback ? ['server-side-fallback-2026-07-01'] : [],
            ...$this->hasUpdates ? ['thinking-display-updates-2026-08-18'] : [],
        ];
    }
}
