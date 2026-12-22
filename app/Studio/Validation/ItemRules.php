<?php

declare(strict_types=1);

namespace App\Studio\Validation;

use App\Registry\Data\Registry;
use App\Registry\Data\Token;
use App\Registry\Lint\LintViolation;
use App\Registry\Lint\ViolationCollector;
use App\Registry\Source\SourceFile;
use App\Studio\Draft;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

/**
 * Checks what the token linter takes for granted: the three files exist and the item JSON has the
 * expected shape.
 */
final class ItemRules
{
    /** Rule of the violations that make the item JSON unusable. */
    public const string INVALID_ITEM = 'invalid-item';

    /**
     * Whether the item JSON can be read safely.
     */
    public function isWellFormed(Draft $draft, Registry $target): bool
    {
        return ! array_any(
            $this->lint($draft, $target),
            static fn (LintViolation $violation): bool => $violation->rule === self::INVALID_ITEM,
        );
    }

    /**
     * @return list<LintViolation>
     */
    public function lint(Draft $draft, Registry $target): array
    {
        $violations = [];
        $contents = $draft->contents();

        foreach ($draft->files() as $file) {
            if (! isset($contents[$file])) {
                $collector = new ViolationCollector(new SourceFile("{$draft->path}/{$file}", ''));
                $collector->error('missing-file', 0, $file, "`{$file}` has not been written.");
                $violations = [...$violations, ...$collector->all()];
            }
        }

        $json = "items/{$draft->item}.json";

        return isset($contents[$json])
            ? [...$violations, ...$this->lintItem(new SourceFile("{$draft->path}/{$json}", $contents[$json]), $draft, $target)]
            : $violations;
    }

    /**
     * @return list<LintViolation>
     */
    private function lintItem(SourceFile $source, Draft $draft, Registry $target): array
    {
        $collector = new ViolationCollector($source);
        $data = json_decode($source->content, true);

        if (! is_array($data)) {
            $collector->error(self::INVALID_ITEM, 0, '', 'The file is not a JSON object: '.json_last_error_msg().'.');

            return $collector->all();
        }

        $errors = Validator::make($data, [
            'name' => ['required', Rule::in([$draft->item])],
            'type' => ['required', Rule::in(['registry:ui'])],
            'title' => ['required', 'string'],
            'description' => ['required', 'string'],
            'category' => ['required', $target->categories === [] ? 'string' : Rule::in($target->categories)],
            'files' => ['missing'],
            'dependencies' => ['array', 'list'],
            'registryDependencies' => ['array', 'list'],
            'tokens' => ['present', 'array'],
            'tokens.*' => ['array:type,value,light,dark,description,group'],
            'tokens.*.type' => ['required', Rule::in(Token::TYPES)],
            'tokens.*.description' => ['required', 'string'],
            'tokens.*.value' => ['string'],
            'tokens.*.light' => ['string'],
            'tokens.*.dark' => ['string'],
            'controls' => ['present', 'array', 'list'],
            'controls.*.prop' => ['required', 'string'],
            'controls.*.type' => ['required', Rule::in(['select', 'boolean', 'text', 'number'])],
            'controls.*.options' => ['required_if:controls.*.type,select', 'array', 'list'],
            'controls.*.options.*' => ['string'],
            'controls.*.default' => ['present'],
        ], [
            'in' => 'The :attribute field must be one of: :values.',
        ])->errors();

        foreach ($errors->messages() as $field => $messages) {
            $key = last(array_filter(explode('.', $field), static fn (string $part): bool => ! is_numeric($part)));
            $offset = strpos($source->content, "\"{$key}\"");
            $collector->error(self::INVALID_ITEM, $offset === false ? 0 : $offset, $field, $messages[0]);
        }

        return $collector->all();
    }
}
