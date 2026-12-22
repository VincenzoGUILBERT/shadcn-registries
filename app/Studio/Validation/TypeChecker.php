<?php

declare(strict_types=1);

namespace App\Studio\Validation;

use App\Studio\Draft;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Process\Exceptions\ProcessTimedOutException;
use Illuminate\Process\Factory;

/**
 * Runs the TypeScript compiler on the files of a draft.
 */
final readonly class TypeChecker
{
    /** Makes the compiler compare the demo with what the app expects from it. */
    private const string CONTRACT = 'contract.ts';

    /**
     * @param  string  $path  directory receiving the generated configurations
     * @param  int  $timeout  in seconds
     */
    public function __construct(
        private Factory $process,
        private Filesystem $files,
        private string $path,
        private int $timeout,
    ) {}

    public function check(Draft $draft): TypecheckResult
    {
        $directory = "{$this->path}/{$draft->id}";
        $this->configure($draft, $directory);

        try {
            $result = $this->process
                ->path(base_path())
                ->timeout($this->timeout)
                ->run([base_path('node_modules/.bin/tsc'), '--project', "{$directory}/tsconfig.json", '--pretty', 'false']);
        } catch (ProcessTimedOutException) {
            return new TypecheckResult(problem: "The TypeScript compiler did not finish within {$this->timeout} seconds.");
        } finally {
            $this->files->deleteDirectory($directory);
        }

        $output = $result->output();

        // `error TS1234:` without a position is about the configuration, not about the draft.
        return $result->failed() && preg_match('/^\S+\(\d+,\d+\): error TS/m', $output) !== 1
            ? new TypecheckResult(problem: 'The TypeScript compiler could not run: '.(trim($output.$result->errorOutput()) ?: 'no output').'. Is `npm install` done?')
            : new TypecheckResult($this->parse($output, $draft));
    }

    private function configure(Draft $draft, string $directory): void
    {
        $this->files->ensureDirectoryExists($directory);

        $include = [
            "{$draft->path}/ui/**/*.tsx",
            "{$draft->path}/demos/**/*.tsx",
            resource_path('js/types/**/*.d.ts'),
        ];

        if (is_file("{$draft->path}/demos/{$draft->item}.tsx")) {
            $include[] = "{$directory}/".self::CONTRACT;
            $this->files->put("{$directory}/".self::CONTRACT, implode("\n", [
                "import * as demo from '{$draft->path}/demos/{$draft->item}';",
                "import type { DemoModule } from '@/types/registry';",
                '',
                'export const contract: DemoModule = demo;',
                '',
            ]));
        }

        $this->files->put("{$directory}/tsconfig.json", json_encode([
            'extends' => base_path('tsconfig.json'),
            'compilerOptions' => ['typeRoots' => [base_path('node_modules/@types')]],
            'include' => $include,
            // The root configuration leaves drafts out.
            'exclude' => [],
        ], JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    /**
     * Keeps the errors of the draft: the files it imports are checked with the registry owning them.
     *
     * @return list<TypeDiagnostic>
     */
    private function parse(string $output, Draft $draft): array
    {
        // Continuation lines are indented.
        preg_match_all('/^(?<file>\S.*?)\((?<line>\d+),(?<column>\d+)\): error (?<code>TS\d+): (?<message>.*(?:\R[ \t]+.*)*)/m', $output, $matches, PREG_SET_ORDER);

        $diagnostics = [];

        foreach ($matches as $match) {
            $file = str_starts_with($match['file'], '/') ? $match['file'] : base_path($match['file']);

            if (basename($file) === self::CONTRACT) {
                $diagnostics[] = new TypeDiagnostic("demos/{$draft->item}.tsx", 1, 1, $match['code'],
                    "The module must export a default component and an optional `examples: DemoExample[]`. {$match['message']}");
            } elseif (str_starts_with($file, "{$draft->path}/")) {
                $diagnostics[] = new TypeDiagnostic(
                    substr($file, strlen($draft->path) + 1),
                    (int) $match['line'],
                    (int) $match['column'],
                    $match['code'],
                    trim($match['message']),
                );
            }
        }

        return $diagnostics;
    }
}
