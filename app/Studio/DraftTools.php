<?php

declare(strict_types=1);

namespace App\Studio;

use App\Registry\Data\Token;
use App\Registry\Data\TokenTier;
use App\Studio\Anthropic\ToolCall;
use App\Studio\Exceptions\StudioException;
use App\Studio\Validation\DraftValidator;
use Illuminate\Support\Facades\Validator;

/**
 * Tools Claude works with. None of them reaches further than the draft and its reference material.
 *
 * @phpstan-type ToolResult array{id: string, content: string, isError: bool}
 */
final readonly class DraftTools
{
    public function __construct(
        private DraftRepository $drafts,
        private DraftValidator $validator,
        private ReferenceLibrary $library,
    ) {}

    /**
     * Tool definitions of the Messages API, sorted by name. The same for every draft, so that they can be cached.
     *
     * @return list<array<string, mixed>>
     */
    public function definitions(): array
    {
        return [
            $this->definition('list_components', 'Lists the components you can compose with: import path, exports and purpose. The system prompt already holds this list; call it only if it may have changed since the conversation started.'),
            $this->definition('list_tokens', 'Lists design tokens with their type and purpose. The system prompt already holds the semantic tokens. Call it to browse the component tokens of existing items, or to filter by type.', [
                'tier' => ['type' => 'string', 'enum' => ['semantic', 'component'], 'description' => 'semantic = tier 2, component = tier 3.'],
                'type' => ['type' => 'string', 'enum' => Token::TYPES, 'description' => 'Only tokens of this type.'],
            ]),
            $this->definition('read_file', 'Reads one file. Call it before composing with a component whose props you have not seen, or to see how an existing component solves a similar problem.', [
                'path' => ['type' => 'string', 'description' => 'A file of the draft (`ui/<item>.tsx`, `items/<item>.json`, `demos/<item>.tsx`) or of a registry (`base/ui/button.tsx`, `base/items/button.json`, `base/demos/button.tsx`, `base/hooks/<name>.ts`, `base/tokens/semantic.json`).'],
            ], ['path']),
            $this->definition('validate', 'Runs the token linter and the TypeScript compiler on the draft and returns every violation with its position. Call it once the three files are written, and again after fixing what it reports.'),
            $this->definition('write_file', 'Creates or replaces one of the three files of the draft. Always send the whole file.', [
                'path' => ['type' => 'string', 'description' => '`ui/<item>.tsx`, `items/<item>.json` or `demos/<item>.tsx`.'],
                'content' => ['type' => 'string', 'description' => 'Complete content of the file.'],
            ], ['path', 'content']),
        ];
    }

    /**
     * What a call does, for the activity shown to the user.
     *
     * @param  string  $rawInput  input received so far, possibly incomplete
     */
    public static function describe(string $name, string $rawInput = ''): string
    {
        $path = preg_match('/"path"\s*:\s*"([^"]+)"/', $rawInput, $match) === 1 ? stripslashes($match[1]) : null;

        return match ($name) {
            'write_file' => 'Writing '.($path ?? 'a file'),
            'read_file' => 'Reading '.($path ?? 'a file'),
            'list_tokens' => 'Browsing tokens',
            'list_components' => 'Browsing components',
            'validate' => 'Checking tokens and types',
            default => $name,
        };
    }

    /**
     * @return ToolResult
     */
    public function run(Draft $draft, ToolCall $call): array
    {
        try {
            return ['id' => $call->id, 'content' => $this->call($draft, $call), 'isError' => false];
        } catch (StudioException $exception) {
            return ['id' => $call->id, 'content' => $exception->getMessage(), 'isError' => true];
        }
    }

    private function call(Draft $draft, ToolCall $call): string
    {
        $input = $this->validated($call);
        $registry = $this->drafts->target($draft);

        return match ($call->name) {
            'write_file' => $this->write($draft, $input['path'], $input['content']),
            'read_file' => $this->read($draft, $input['path']),
            'list_tokens' => $this->library->tokens($registry, TokenTier::tryFrom($input['tier'] ?? ''), $input['type'] ?? null),
            'list_components' => $this->library->components($registry),
            'validate' => $this->validator->validate($draft)->describe(),
            default => throw new StudioException("Unknown tool `{$call->name}`."),
        };
    }

    /**
     * Inputs are streamed without being checked by the API.
     *
     * @return array<string, string>
     */
    private function validated(ToolCall $call): array
    {
        if ($call->input === null) {
            throw new StudioException((string) json_encode(['INVALID_JSON' => $call->rawInput]));
        }

        $definition = array_find($this->definitions(), static fn (array $tool): bool => $tool['name'] === $call->name);
        $rules = [];

        foreach ($definition['input_schema']['properties'] ?? [] as $name => $schema) {
            $isRequired = in_array($name, $definition['input_schema']['required'] ?? [], true);
            $rules[$name] = [$isRequired ? 'required' : 'nullable', 'string', ...isset($schema['enum']) ? ['in:'.implode(',', $schema['enum'])] : []];
        }

        $validator = Validator::make($call->input, $rules);

        if ($validator->fails()) {
            throw new StudioException('Invalid input: '.implode(' ', $validator->errors()->all()));
        }

        return array_filter($validator->validated(), is_string(...));
    }

    private function write(Draft $draft, string $path, string $content): string
    {
        if (str_ends_with($path, '.json') && ! json_validate($content)) {
            throw new StudioException("`{$path}` was not written, it is not valid JSON: ".json_last_error_msg().'.');
        }

        $this->drafts->write($draft, $path, rtrim($content)."\n");

        return "`{$path}` written.";
    }

    private function read(Draft $draft, string $path): string
    {
        return in_array($path, $draft->files(), true)
            ? $draft->contents()[$path] ?? throw new StudioException("`{$path}` has not been written yet.")
            : $this->library->read($this->drafts->target($draft), $path);
    }

    /**
     * @param  array<string, array<string, mixed>>  $properties
     * @param  list<string>  $required
     * @return array<string, mixed>
     */
    private function definition(string $name, string $description, array $properties = [], array $required = []): array
    {
        return [
            'name' => $name,
            'description' => $description,
            // File contents are shown as they are generated instead of arriving all at once.
            'eager_input_streaming' => true,
            'input_schema' => [
                'type' => 'object',
                ...$properties === [] ? [] : ['properties' => $properties],
                ...$required === [] ? [] : ['required' => $required],
                'additionalProperties' => false,
            ],
        ];
    }
}
