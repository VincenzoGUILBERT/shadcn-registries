<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Registry\Lint\LintReports;
use App\Registry\Lint\RegistryLintReport;
use Inertia\Inertia;
use Inertia\Response;

final class LintController extends Controller
{
    public function __invoke(LintReports $reports): Response
    {
        return Inertia::render('lint/index', [
            'reports' => array_map(static fn (RegistryLintReport $report): array => $report->toArray(), $reports->all()),
        ]);
    }
}
