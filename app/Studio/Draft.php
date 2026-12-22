<?php

declare(strict_types=1);

namespace App\Studio;

use App\Studio\Anthropic\Usage;
use App\Studio\Validation\ValidationReport;
use Carbon\CarbonImmutable;

/**
 * A component being written, stored in `_drafts/<id>/` with the shape of a registry.
 *
 * @phpstan-import-type UsageArray from Usage
 * @phpstan-import-type ReportArray from ValidationReport
 *
 * @phpstan-type Entry array{type: string, at: string, text?: string, level?: string, tool?: string, isError?: bool, round?: int, passed?: bool, errorCount?: int, warningCount?: int, typeErrorCount?: int}
 * @phpstan-type DraftData array{id: string, registry: string, item: string, title: string, model: string, prompt: string, status: string, createdAt: string, updatedAt: string, usage: UsageArray, report: ReportArray|null, entries: list<Entry>}
 */
final class Draft
{
    /** Directory, inside the registries directory, holding every draft. */
    public const string DIRECTORY = '_drafts';

    /**
     * @param  string  $registry  name of the registry the draft is meant for
     * @param  string  $prompt  first request of the user
     * @param  list<Entry>  $entries  the conversation, as shown to the user
     */
    public function __construct(
        public readonly string $id,
        public readonly string $path,
        public readonly string $registry,
        public readonly string $item,
        public readonly string $title,
        public readonly string $model,
        public readonly string $prompt,
        public readonly CarbonImmutable $createdAt,
        public CarbonImmutable $updatedAt,
        public DraftStatus $status = DraftStatus::New,
        public Usage $usage = new Usage,
        public ?ValidationReport $report = null,
        public array $entries = [],
    ) {}

    /**
     * Import alias of the draft, in place of a registry name.
     */
    public function alias(): string
    {
        return self::DIRECTORY."/{$this->id}";
    }

    /**
     * @return list<string> the files that make a component, relative to the draft
     */
    public function files(): array
    {
        return ["ui/{$this->item}.tsx", "items/{$this->item}.json", "demos/{$this->item}.tsx"];
    }

    /**
     * @return array<string, string> contents of the files written so far, keyed by relative path
     */
    public function contents(): array
    {
        $contents = [];

        foreach ($this->files() as $file) {
            if (is_file("{$this->path}/{$file}")) {
                $contents[$file] = (string) file_get_contents("{$this->path}/{$file}");
            }
        }

        return $contents;
    }

    /**
     * Identifies the current state of the files.
     */
    public function fingerprint(): string
    {
        return hash('xxh128', serialize($this->contents()));
    }

    /**
     * @param  array{text?: string, level?: string, tool?: string, isError?: bool, round?: int, passed?: bool, errorCount?: int, warningCount?: int, typeErrorCount?: int}  $data
     */
    public function log(string $type, array $data): void
    {
        $this->entries[] = ['type' => $type, 'at' => CarbonImmutable::now()->toIso8601String(), ...$data];
    }

    /**
     * @return DraftData
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'registry' => $this->registry,
            'item' => $this->item,
            'title' => $this->title,
            'model' => $this->model,
            'prompt' => $this->prompt,
            'status' => $this->status->value,
            'createdAt' => $this->createdAt->toIso8601String(),
            'updatedAt' => $this->updatedAt->toIso8601String(),
            'usage' => $this->usage->toArray(),
            'report' => $this->report?->toArray(),
            'entries' => $this->entries,
        ];
    }

    /**
     * @param  DraftData  $data
     */
    public static function fromArray(string $path, array $data): self
    {
        return new self(
            id: $data['id'],
            path: $path,
            registry: $data['registry'],
            item: $data['item'],
            title: $data['title'],
            model: $data['model'],
            prompt: $data['prompt'],
            createdAt: CarbonImmutable::parse($data['createdAt']),
            updatedAt: CarbonImmutable::parse($data['updatedAt']),
            status: DraftStatus::from($data['status']),
            usage: Usage::fromArray($data['usage']),
            report: $data['report'] === null ? null : ValidationReport::fromArray($data['report']),
            entries: $data['entries'],
        );
    }
}
