<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Registry\Exceptions\ScaffoldingFailed;
use App\Registry\Scaffolder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

#[Signature('registry:make
    {name : Directory name of the registry, in kebab-case}
    {--extends=base : Comma separated registries to extend, empty for none}
    {--prefix= : Prefix of its item names, `<name>-` by default when it extends another registry}')]
#[Description('Create a registry')]
final class MakeRegistry extends Command
{
    public function handle(Scaffolder $scaffolder): int
    {
        $name = (string) $this->argument('name');
        $extends = array_values(array_filter(array_map(trim(...), explode(',', (string) $this->option('extends')))));
        $prefix = $this->option('prefix') ?? ($extends === [] ? '' : "{$name}-");

        try {
            $files = $scaffolder->registry($name, $extends, $prefix);
        } catch (ScaffoldingFailed $exception) {
            $this->fail($exception->getMessage());
        }

        $this->components->info("Registry @{$name} created.");
        $this->components->bulletList(array_map(static fn (string $file): string => Str::after($file, base_path().'/'), $files));

        return self::SUCCESS;
    }
}
