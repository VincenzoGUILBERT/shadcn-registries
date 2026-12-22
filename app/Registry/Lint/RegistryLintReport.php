<?php

declare(strict_types=1);

namespace App\Registry\Lint;

/**
 * Report of a registry, or of the pseudo registry `app`.
 *
 * @phpstan-import-type ViolationArray from LintViolation
 */
final readonly class RegistryLintReport
{
    /**
     * @param  array<string, LintReport>  $items  keyed by item name
     */
    public function __construct(
        public string $registry,
        public LintReport $report,
        public array $items = [],
    ) {}

    public function forItem(string $item): LintReport
    {
        return $this->items[$item] ?? new LintReport;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'registry' => $this->registry,
            ...$this->report->toArray(),
            'ignoredCount' => count($this->report->ignored),
            'items' => (object) array_map(static fn (LintReport $report): array => $report->toArray(), $this->items),
        ];
    }

    /**
     * Plain arrays for the cache, which refuses to unserialize objects.
     *
     * @return array{violations: list<ViolationArray>, items: array<string, list<ViolationArray>>}
     */
    public function toCache(): array
    {
        return [
            'violations' => array_map(
                static fn (LintViolation $violation): array => $violation->toArray(),
                [...$this->report->violations, ...$this->report->ignored],
            ),
            'items' => array_map(static fn (LintReport $report): array => $report->toArray()['violations'], $this->items),
        ];
    }

    /**
     * @param  array{violations: list<ViolationArray>, items: array<string, list<ViolationArray>>}  $data
     */
    public static function fromCache(string $registry, array $data): self
    {
        return new self($registry, LintReport::fromArray($data['violations']), array_map(LintReport::fromArray(...), $data['items']));
    }
}
