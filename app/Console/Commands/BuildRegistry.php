<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Registry\ItemBuilder;
use App\Registry\RegistryRepository;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

#[Signature('registry:build {registry? : Export this registry only}')]
#[Description('Export the public registry JSON as static files')]
final class BuildRegistry extends Command
{
    use ResolvesRegistries;

    public function handle(RegistryRepository $registries, ItemBuilder $builder): int
    {
        $output = config()->string('registry.export_path');

        foreach ($this->selectedRegistries($registries) as $registry) {
            $directory = "{$output}/{$registry->name}";
            File::deleteDirectory($directory);
            File::ensureDirectoryExists($directory);

            $documents = ['registry' => $builder->index($registry)];

            foreach ($builder->names($registry) as $name) {
                $documents[$name] = $builder->build($registry, $name);
            }

            foreach ($documents as $name => $document) {
                File::put("{$directory}/{$name}.json", json_encode($document, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
            }

            $this->components->info("{$registry->namespace}: ".count($documents).' files written to '.Str::after($directory, base_path().'/').'.');
        }

        return self::SUCCESS;
    }
}
