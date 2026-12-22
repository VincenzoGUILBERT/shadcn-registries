<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Registry\Tokens\TokenCompiler;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('registry:css')]
#[Description('Compile the tokens of every registry into resources/css/registry.generated.css')]
final class CompileRegistryCss extends Command
{
    public function handle(TokenCompiler $compiler): int
    {
        $this->components->info($compiler->write() ? 'Registry stylesheet compiled.' : 'Registry stylesheet already up to date.');

        return self::SUCCESS;
    }
}
