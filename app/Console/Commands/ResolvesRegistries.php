<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Registry\Data\Registry;
use App\Registry\RegistryRepository;
use Illuminate\Console\Command;

/**
 * @mixin Command
 */
trait ResolvesRegistries
{
    /**
     * @return list<Registry> the registry given as argument, or all of them
     */
    private function selectedRegistries(RegistryRepository $registries): array
    {
        $name = $this->argument('registry');

        if (! is_string($name)) {
            return array_values($registries->all());
        }

        $registry = $registries->find($name);

        if ($registry === null) {
            $this->fail("Registry `{$name}` does not exist.");
        }

        return [$registry];
    }
}
