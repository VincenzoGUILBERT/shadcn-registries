<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Registry\Exceptions\ScaffoldingFailed;
use App\Registry\RegistryRepository;
use App\Registry\Scaffolder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

#[Signature('registry:item
    {registry : Registry receiving the item}
    {name : Item name in kebab-case, the registry prefix is added when missing}
    {--category= : One of the categories of the registry}')]
#[Description('Create a component with its metadata and its demo')]
final class MakeRegistryItem extends Command
{
    use ResolvesRegistries;

    public function handle(RegistryRepository $registries, Scaffolder $scaffolder): int
    {
        [$registry] = $this->selectedRegistries($registries);

        try {
            $files = $scaffolder->item($registry, (string) $this->argument('name'), $this->option('category'));
        } catch (ScaffoldingFailed $exception) {
            $this->fail($exception->getMessage());
        }

        $this->components->info("Item {$registry->namespace}/".basename($files[0], '.tsx').' created.');
        $this->components->bulletList(array_map(static fn (string $file): string => Str::after($file, base_path().'/'), $files));

        return self::SUCCESS;
    }
}
