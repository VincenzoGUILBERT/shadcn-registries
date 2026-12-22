<?php

declare(strict_types=1);

namespace App\Studio\Validation;

/**
 * @phpstan-import-type DiagnosticArray from TypeDiagnostic
 *
 * @phpstan-type TypecheckArray array{problem: string|null, diagnostics: list<DiagnosticArray>}
 */
final readonly class TypecheckResult
{
    /**
     * @param  list<TypeDiagnostic>  $diagnostics
     * @param  string|null  $problem  why the compiler could not run, null when it did
     */
    public function __construct(
        public array $diagnostics = [],
        public ?string $problem = null,
    ) {}

    /**
     * @param  TypecheckArray  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(array_map(TypeDiagnostic::fromArray(...), $data['diagnostics']), $data['problem']);
    }

    /**
     * @return TypecheckArray
     */
    public function toArray(): array
    {
        return [
            'problem' => $this->problem,
            'diagnostics' => array_map(static fn (TypeDiagnostic $diagnostic): array => $diagnostic->toArray(), $this->diagnostics),
        ];
    }
}
