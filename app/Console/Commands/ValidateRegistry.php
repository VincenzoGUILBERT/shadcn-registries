<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Registry\ItemBuilder;
use App\Registry\RegistryRepository;
use App\Registry\Schema\RegistrySchemas;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('registry:validate {registry? : Validate this registry only}')]
#[Description('Validate the served JSON against the official shadcn schemas')]
final class ValidateRegistry extends Command
{
    use ResolvesRegistries;

    public function handle(RegistryRepository $registries, ItemBuilder $builder, RegistrySchemas $schemas): int
    {
        $isValid = true;

        foreach ($this->selectedRegistries($registries) as $registry) {
            $errors = ['registry.json' => $schemas->validateIndex($builder->index($registry))];

            foreach ($builder->names($registry) as $name) {
                $errors["{$name}.json"] = $schemas->validateItem($builder->build($registry, $name) ?? []);
            }

            $failures = array_filter($errors);
            $isValid = $isValid && $failures === [];

            foreach ($failures as $document => $messages) {
                $this->components->error("{$registry->namespace} {$document}");
                $this->components->bulletList($messages);
            }

            if ($failures === []) {
                $this->components->info("{$registry->namespace}: ".count($errors).' documents are valid.');
            }
        }

        return $isValid ? self::SUCCESS : self::FAILURE;
    }
}
