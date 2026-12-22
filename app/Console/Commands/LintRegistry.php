<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Registry\Lint\LintReports;
use App\Registry\Lint\LintViolation;
use App\Registry\Lint\RegistryLintReport;
use App\Registry\RegistryRepository;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Collection;
use Symfony\Component\Console\Formatter\OutputFormatter;
use Symfony\Component\Console\Output\OutputInterface;

#[Signature('registry:lint
    {registry? : Lint this registry only, instead of every registry and the application UI}
    {--app : Lint the application UI only}
    {--json : Print the reports as JSON}')]
#[Description('Check that every design value comes from a token')]
final class LintRegistry extends Command
{
    use ResolvesRegistries;

    public function handle(LintReports $reports, RegistryRepository $registries): int
    {
        $selected = match (true) {
            (bool) $this->option('app') => [$reports->forApp()],
            $this->argument('registry') === null => $reports->all(),
            default => array_map($reports->forRegistry(...), $this->selectedRegistries($registries)),
        };

        if ($this->option('json')) {
            $this->output->writeln(
                (string) json_encode(array_map(static fn (RegistryLintReport $report): array => $report->toArray(), $selected), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
                OutputInterface::OUTPUT_RAW,
            );
        } else {
            array_walk($selected, $this->render(...));
        }

        return array_all($selected, static fn (RegistryLintReport $report): bool => $report->report->passed())
            ? self::SUCCESS
            : self::FAILURE;
    }

    private function render(RegistryLintReport $report): void
    {
        new Collection($report->report->violations)
            ->groupBy('file')
            ->each(function (Collection $violations, string $file): void {
                $this->newLine();
                $this->line("  <options=bold>{$file}</>");
                $violations->each($this->renderViolation(...));
            });

        $summary = $report->report;
        $status = $summary->passed() ? '<fg=green>PASS</>' : '<fg=red>FAIL</>';

        $ignored = $summary->ignored === [] ? '' : ', '.count($summary->ignored).' ignored';

        $this->newLine();
        $this->line("  {$status} <options=bold>{$report->registry}</>: {$summary->errorCount} errors, {$summary->warningCount} warnings{$ignored}");

        foreach ($summary->ignored as $violation) {
            $this->line('    <fg=gray>ignored '.OutputFormatter::escape("{$violation->file}:{$violation->line} {$violation->rule}: {$violation->snippet} ({$violation->reason})").'</>');
        }
    }

    private function renderViolation(LintViolation $violation): void
    {
        $color = $violation->severity === LintViolation::ERROR ? 'red' : 'yellow';

        $this->line(sprintf(
            '    <fg=gray>%s</> <fg=%s>%s</> <fg=cyan>%s</> %s',
            str_pad("{$violation->line}:{$violation->column}", 7),
            $color,
            str_pad($violation->severity, 7),
            $violation->rule,
            OutputFormatter::escape($violation->message),
        ));

        if ($violation->suggestion !== null) {
            $this->line('            <fg=gray>→ '.OutputFormatter::escape($violation->suggestion).'</>');
        }
    }
}
