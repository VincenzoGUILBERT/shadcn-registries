<?php

declare(strict_types=1);

namespace App\Studio;

use App\Registry\Data\Registry;
use App\Registry\JsonFile;
use App\Registry\RegistryRepository;
use App\Registry\Tokens\CssRules;
use App\Studio\Exceptions\StudioException;
use Carbon\CarbonImmutable;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Str;

/**
 * Stores drafts on disk, next to the registries they are meant for.
 *
 * @phpstan-import-type DraftData from Draft
 */
final readonly class DraftRepository
{
    private const string METADATA = 'draft.json';

    public function __construct(
        private RegistryRepository $registries,
        private Filesystem $files,
        private string $path,
    ) {}

    /**
     * @return list<Draft> most recently updated first
     */
    public function all(): array
    {
        $drafts = array_values(array_filter(array_map(
            fn (string $directory): ?Draft => $this->find(basename($directory)),
            glob("{$this->path}/*", GLOB_ONLYDIR) ?: [],
        )));

        usort($drafts, static fn (Draft $a, Draft $b): int => $b->updatedAt <=> $a->updatedAt);

        return $drafts;
    }

    public function find(string $id): ?Draft
    {
        $directory = "{$this->path}/{$id}";

        if (preg_match('/^[a-z0-9-]+$/', $id) !== 1 || ! is_file("{$directory}/".self::METADATA)) {
            return null;
        }

        /** @var DraftData $data */
        $data = JsonFile::read("{$directory}/".self::METADATA);
        $draft = Draft::fromArray($directory, $data);

        if ($draft->status === DraftStatus::Generating && ($lock = DraftLock::acquire($draft)) !== null) {
            // The process that was generating is gone.
            $lock->release();
            $draft->status = DraftStatus::Stopped;
        }

        return $draft;
    }

    /**
     * @param  string  $item  complete item name, with the prefix of the registry
     */
    public function create(Registry $registry, string $item, string $prompt, string $model): Draft
    {
        $id = "{$item}-".Str::lower(Str::random(6));
        $now = CarbonImmutable::now();
        $draft = new Draft($id, "{$this->path}/{$id}", $registry->name, $item, Str::headline($item), $model, $prompt, $now, $now);

        $this->save($draft);

        return $draft;
    }

    public function save(Draft $draft): void
    {
        $draft->updatedAt = CarbonImmutable::now();
        $this->writeJson("{$draft->path}/".self::METADATA, $draft->toArray());
    }

    /**
     * @param  string  $file  one of `Draft::files()`
     */
    public function write(Draft $draft, string $file, string $content): void
    {
        if (! in_array($file, $draft->files(), true)) {
            throw new StudioException("`{$file}` is not a file of this draft. Allowed: ".implode(', ', $draft->files()).'.');
        }

        $this->files->ensureDirectoryExists(dirname("{$draft->path}/{$file}"));
        // Written in place: Vite takes a renamed file for a new module.
        $this->files->put("{$draft->path}/{$file}", $content, lock: true);
        $this->registries->flush();
    }

    public function delete(Draft $draft): void
    {
        $this->files->deleteDirectory($draft->path);
        $this->registries->flush();
    }

    /**
     * Registry the draft is meant for.
     */
    public function target(Draft $draft): Registry
    {
        return $this->registries->find($draft->registry)
            ?? throw new StudioException("Registry `{$draft->registry}` no longer exists.");
    }

    /**
     * The draft seen as a registry extending its target, so that the rules of registries apply to it.
     */
    public function asRegistry(Draft $draft): Registry
    {
        $target = $this->target($draft);
        $loaded = $this->registries->load($draft->path);

        return new Registry(
            name: $draft->alias(),
            path: $draft->path,
            namespace: $target->namespace,
            title: $target->title,
            description: $target->description,
            extends: [$target->name],
            prefix: $target->prefix,
            categories: $target->categories,
            dependencies: [],
            css: new CssRules([]),
            items: $loaded->items,
            tokens: [],
            presets: [],
        );
    }

    public function conversation(Draft $draft): ?Conversation
    {
        $file = "{$draft->path}/conversation.json";

        return is_file($file) ? Conversation::fromObject(JsonFile::readObject($file)) : null;
    }

    public function saveConversation(Draft $draft, Conversation $conversation): void
    {
        $this->writeJson("{$draft->path}/conversation.json", $conversation->toArray());
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function writeJson(string $path, array $data): void
    {
        $this->files->ensureDirectoryExists(dirname($path));
        $this->files->replace($path, json_encode(
            $data,
            JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION,
        )."\n");
    }
}
