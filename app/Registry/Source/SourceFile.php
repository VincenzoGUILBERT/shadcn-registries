<?php

declare(strict_types=1);

namespace App\Registry\Source;

use App\Registry\Data\Token;
use Illuminate\Support\Str;

/**
 * A source file and what can be read from it without executing it.
 */
final class SourceFile
{
    /** @var array{literals: list<StringLiteral>, code: string}|null */
    private ?array $tokens = null;

    /** @var array{variables: array<string, true>, themeVariables: array<string, true>}|null */
    private ?array $references = null;

    public function __construct(
        public readonly string $path,
        public readonly string $content,
    ) {}

    public static function read(string $path): self
    {
        return new self($path, (string) file_get_contents($path));
    }

    /**
     * Path relative to the repository root.
     */
    public function relativePath(): string
    {
        return Str::after($this->path, base_path().'/');
    }

    /**
     * @return list<StringLiteral>
     */
    public function literals(): array
    {
        return $this->tokens()['literals'];
    }

    /**
     * The source with comments and string contents replaced by spaces.
     */
    public function code(): string
    {
        return $this->tokens()['code'];
    }

    /**
     * @return list<string> module specifiers of the static and dynamic imports
     */
    public function imports(): array
    {
        return array_values(array_unique(array_map(
            static fn (StringLiteral $literal): string => $literal->text,
            array_filter($this->literals(), static fn (StringLiteral $literal): bool => $literal->isModuleSpecifier()),
        )));
    }

    /**
     * Whether the source uses a token, through its custom property or a Tailwind utility.
     */
    public function uses(Token $token): bool
    {
        $references = $this->references ??= $this->collectReferences();

        if (isset($references['variables'][$token->name])) {
            return true;
        }

        $themeVariable = $token->theme === null ? null : substr($token->theme, 2);

        return $themeVariable !== null
            && (isset($references['variables'][$themeVariable]) || isset($references['themeVariables'][$themeVariable]));
    }

    /**
     * @return array{int, int} 1-based line and column of a byte offset
     */
    public function positionAt(int $offset): array
    {
        $before = substr($this->content, 0, $offset);
        $lineStart = strrpos($before, "\n");

        return [
            substr_count($before, "\n") + 1,
            mb_strlen($lineStart === false ? $before : substr($before, $lineStart + 1)) + 1,
        ];
    }

    /**
     * @return array{variables: array<string, true>, themeVariables: array<string, true>}
     */
    private function collectReferences(): array
    {
        $variables = $themeVariables = [];

        foreach ($this->literals() as $literal) {
            foreach (VariableReference::allIn($literal->text) as $reference) {
                $variables[$reference->name] = true;
            }

            foreach ($literal->classTokens() as $class) {
                foreach (ThemeUtilities::themeVariablesOf($class->utility) as $variable) {
                    $themeVariables[$variable] = true;
                }
            }
        }

        return ['variables' => $variables, 'themeVariables' => $themeVariables];
    }

    /**
     * @return array{literals: list<StringLiteral>, code: string}
     */
    private function tokens(): array
    {
        return $this->tokens ??= SourceLexer::tokenize($this->content);
    }
}
