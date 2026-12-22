<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Data\TokenTier;
use App\Registry\Source\ClassToken;
use App\Registry\Source\SourceFile;
use App\Registry\Source\StringLiteral;
use App\Registry\Source\ThemeUtilities;
use App\Registry\Source\VariableReference;

/**
 * Checks that a TS/TSX source takes every design value from tokens or the Tailwind scale.
 */
final readonly class SourceLinter
{
    /** Attributes and style properties whose whole value is a colour. */
    private const string COLOR_PROPERTY = '/\b(?:fill|stroke|color|stopColor|floodColor|lightingColor|background|backgroundColor|borderColor|outlineColor)["\']?\s*[=:]\s*\{?$/';

    /** React turns bare numbers into pixels for these style properties. */
    private const string LENGTH_PROPERTY = '(?:(?:min|max)?(?:[Ww]idth|[Hh]eight)|top|right|bottom|left|inset\w*|margin\w*|padding\w*|(?:row|column)?[Gg]ap|fontSize|letterSpacing|flexBasis|border\w*(?:Width|Radius)|outline(?:Width|Offset)|translate|zIndex)';

    /** Style properties holding a length, a duration or an angle. */
    private const string STYLE_PROPERTY = '(?:'.self::LENGTH_PROPERTY.'|(?:transition|animation)(?:Duration|Delay)?|transform|rotate|lineHeight|boxShadow|textShadow|filter|backdropFilter|perspective)';

    /**
     * @param  list<string>  $palette
     */
    public function __construct(
        private LiteralDetector $literals,
        private array $palette,
    ) {}

    /**
     * @return list<LintViolation>
     */
    public function lint(SourceFile $source, LintScope $scope): array
    {
        $violations = new ViolationCollector($source);
        $styles = $this->styleAttributes($source->code());
        $assigned = $this->assignedVariables($source->content);

        $annotations = IgnoreAnnotation::allIn($source, $scope->importableRegistries !== null && basename(dirname($source->path)) === 'demos');
        $used = [];

        foreach ($styles as [$start, $end]) {
            $this->checkStyleNumbers(substr($source->code(), $start, $end - $start), $start, $violations);
        }

        foreach ($source->literals() as $literal) {
            if ($literal->isModuleSpecifier()) {
                $this->checkImport($literal, $scope, $violations);

                continue;
            }

            $this->checkReferences($literal, $scope, $assigned, $source, $violations);

            if (array_any($styles, static fn (array $style): bool => $literal->offset > $style[0] && $literal->offset < $style[1])) {
                $this->checkStyleString($literal, $violations);

                continue;
            }

            $waivers = $this->waiversFor($literal, $source, $annotations);
            $broken = $violations->waive(
                array_column($waivers, 'rule'),
                fn () => $this->checkValues($literal, $scope, $source, $violations),
            );

            foreach ($waivers as $waiver) {
                $used[$waiver->offset] = ($used[$waiver->offset] ?? false) || in_array($waiver->rule, $broken, true);
            }
        }

        foreach ($annotations as $annotation) {
            $problem = $annotation->problem ?? (($used[$annotation->offset] ?? false) ? null : 'no displayed text of the next line breaks this rule');

            if ($problem !== null) {
                $violations->error('invalid-ignore', $annotation->offset, $annotation->text,
                    "This annotation is void: {$problem}.",
                    'Write `// token-lint-ignore <rule> -- <reason>` on the line before the displayed text, or remove it.');
            }
        }

        return $violations->all();
    }

    private function checkValues(StringLiteral $literal, LintScope $scope, SourceFile $source, ViolationCollector $violations): void
    {
        $this->checkFunctions($literal, $violations);

        if ($this->literals->isDimension($literal->text) && $this->isStyleValue($literal, $source)) {
            $violations->warning('no-inline-style-literal', $literal->offset, $literal->text,
                "`{$literal->text}` is a hard-coded dimension.",
                'Declare it as a token and reference it with `var(--…)`.');
        }

        foreach ($literal->classTokens() as $class) {
            $this->checkClass($class, $scope, $violations);
        }
    }

    /**
     * Whether a string ends up in CSS: it is the value of a style property, of a custom property,
     * or of a name that one of them reads. Anything else, such as `<Step description="8.1s" />`, is text.
     */
    private function isStyleValue(StringLiteral $literal, SourceFile $source): bool
    {
        $target = '/(?:(?<property>--[\w-]+["\'`]?(?:\s+as\s+[\w.]+)?\]?|\b'.self::STYLE_PROPERTY.')["\']?|\b(?<name>[A-Za-z_$][\w$]*)(?:\s*:\s*[\w.<>\[\]| ]+)?)\s*(?<![=!<>])[=:]\s*\{?(?:[^;{}=]*(?:\?[^;{}=]*:|\?|\|\|)\s*)?$/';
        $before = substr($source->content, max(0, $literal->offset - 1 - 120), min(120, $literal->offset - 1));

        if (preg_match('/\bsetProperty\([^)]*,\s*$/', $before) === 1) {
            return true;
        }

        if (preg_match($target, $before, $match) !== 1) {
            return false;
        }

        if (($match['name'] ?? '') === '') {
            return true;
        }

        $name = '(?<![\w$.])'.preg_quote($match['name'], '/').'(?![\w$])';
        $readers = '--[\w-]+["\'`](?:\s+as\s+[\w.]+)?\s*\]?\s*:|\b'.self::STYLE_PROPERTY.'["\']?\s*[:=]|\bsetProperty\([^,)]*,';

        return preg_match("/(?:{$readers})[^,;\n]*{$name}/", $source->content) === 1;
    }

    /**
     * Annotations of the line before a string, unless that string is plainly a class or an attribute that paints.
     *
     * @param  list<IgnoreAnnotation>  $annotations
     * @return list<IgnoreAnnotation>
     */
    private function waiversFor(StringLiteral $literal, SourceFile $source, array $annotations): array
    {
        if ($annotations === []
            || preg_match('/(?:\b[cC]lassName\w*\s*[=:]\s*\{?|\b(?:cn|cva|clsx|twMerge)\()$/', $literal->context) === 1
            || preg_match(self::COLOR_PROPERTY, $literal->context) === 1) {
            return [];
        }

        $line = $source->positionAt($literal->offset)[0];

        return array_values(array_filter(
            $annotations,
            static fn (IgnoreAnnotation $annotation): bool => $annotation->problem === null && $annotation->line === $line - 1,
        ));
    }

    /**
     * Colours and easings, wherever they appear in a string.
     */
    private function checkFunctions(StringLiteral $literal, ViolationCollector $violations): void
    {
        // Colours in variants are selectors: `[&_line[stroke='#ccc']]:stroke-border`.
        $text = $literal->text;

        foreach ($literal->classTokens() as $class) {
            $length = $class->utilityOffset - $class->offset;
            $text = substr_replace($text, str_repeat(' ', $length), $class->offset - $literal->offset, $length);
        }

        // `href="#abc"` is a fragment.
        $colors = preg_match('/\b(?:href|to|id|htmlFor)["\']?\s*[=:]\s*\{?$/', $literal->context) === 1
            ? []
            : $this->literals->colors($text);

        if (preg_match(self::COLOR_PROPERTY, $literal->context) === 1) {
            $colors = [...$colors, ...$this->literals->namedColors($text)];
        }

        foreach ($colors as $color) {
            $this->reportColor($color['text'], $literal->offset + $color['offset'], $violations, self::wordAround($literal->text, $color));
        }

        foreach ($this->literals->easings($text) as $easing) {
            $violations->error('no-hardcoded-easing', $literal->offset + $easing['offset'], self::wordAround($literal->text, $easing),
                "`{$easing['text']}` hard-codes an easing curve.",
                'Use `ease-standard`, or an easing token through `ease-(--…)`.');
        }
    }

    private function checkClass(ClassToken $class, LintScope $scope, ViolationCollector $violations): void
    {
        $utility = $class->utility;
        $offset = $class->utilityOffset;

        if (preg_match('/^(?:animation-)?(?:duration|delay)-0*[1-9]\d*$/', $utility) === 1) {
            $violations->error('no-hardcoded-duration', $offset, $class->class,
                "`{$utility}` hard-codes a duration.",
                Suggestions::forDuration($scope->tokens, $utility));

            return;
        }

        if (preg_match('/^z-(?:(\d+)|\[(-?\d+)\])$/', $utility, $match) === 1) {
            $value = $match[2] ?? $match[1];

            $violations->error('no-hardcoded-z-index', $offset, $class->class,
                "`{$utility}` hard-codes a stacking level.",
                Suggestions::forZIndex($scope->tokens, $value));

            return;
        }

        $roots = ThemeUtilities::COLOR_ROOTS;
        $palette = implode('|', $this->palette);

        if (preg_match("/^(?:[a-z-]+-(?:{$palette})-(?:50|[1-9]00|950)|(?:{$roots})-(?:black|white))(?:\\/.+)?$/", $utility) === 1) {
            $violations->error('no-raw-color', $offset, $class->class,
                "`{$utility}` uses a palette colour instead of a semantic one.",
                Suggestions::forPalette($utility));
        }

        foreach ($class->arbitraryValues() as $value) {
            $this->checkArbitraryValue($class, $value, $violations);
        }
    }

    /**
     * @param  array{text: string, offset: int}  $value
     */
    private function checkArbitraryValue(ClassToken $class, array $value, ViolationCollector $violations): void
    {
        foreach ($this->literals->namedColors($value['text']) as $color) {
            $this->reportColor($color['text'], $value['offset'] + $color['offset'], $violations, $class->class);
        }

        $dimensions = $this->literals->dimensions($value['text']);

        if ($dimensions !== []) {
            $list = implode('`, `', array_unique(array_column($dimensions, 'text')));

            $violations->error('no-arbitrary-literal', $value['offset'], $class->class,
                "`{$class->utility}` contains the literal `{$list}`.",
                Suggestions::forArbitraryValue($class->utility, $value['text']));
        }
    }

    /**
     * @param  array<string, true>  $assigned
     */
    private function checkReferences(StringLiteral $literal, LintScope $scope, array $assigned, SourceFile $source, ViolationCollector $violations): void
    {
        foreach (VariableReference::allIn($literal->text) as $reference) {
            $offset = $literal->offset + $reference->offset;
            $token = $scope->tokens->resolve($reference->name);

            if ($token?->tier === TokenTier::Primitive) {
                $violations->error('no-primitive-reference', $offset, "--{$reference->name}",
                    "`--{$reference->name}` is a primitive: components may only read semantic and component tokens.",
                    'Reference a semantic token, or declare a component token that does.');

                continue;
            }

            if (isset($assigned[$reference->name])
                || $scope->knows($reference->name)
                || $this->isChartColor($reference->name, $source)) {
                continue;
            }

            $similar = $scope->similarTo($reference->name);

            $violations->error('unknown-token', $offset, "--{$reference->name}",
                "`--{$reference->name}` is not a declared token.",
                $similar === null ? 'Declare it in tokens/semantic.json or in the item JSON.' : "Did you mean `--{$similar}`?");
        }
    }

    /**
     * `ChartContainer` exposes each key of the chart configuration as `--color-<key>`.
     */
    private function isChartColor(string $variable, SourceFile $source): bool
    {
        return str_starts_with($variable, 'color-')
            && preg_match('/(?<![\w-])["\']?'.preg_quote(substr($variable, 6), '/').'["\']?\s*:\s*\{/', $source->content) === 1;
    }

    private function checkImport(StringLiteral $literal, LintScope $scope, ViolationCollector $violations): void
    {
        if ($scope->importableRegistries === null || preg_match('#^(?:@/|\.)#', $literal->text) !== 1) {
            return;
        }

        $isPortable = preg_match('#^@/registry/((?:_drafts/)?[\w-]+)/(?:ui|hooks|lib)/#', $literal->text, $match) === 1
            && in_array($match[1], $scope->importableRegistries, true);

        if (! $isPortable && $literal->text !== '@/types/registry') {
            $violations->error('invalid-import', $literal->offset, $literal->text,
                "`{$literal->text}` cannot be resolved once the item is installed in another project.",
                'Import from `@/registry/<registry>/{ui,hooks,lib}/…` of this registry or of one it extends.');
        }
    }

    private function checkStyleString(StringLiteral $literal, ViolationCollector $violations): void
    {
        $found = [
            ...$this->literals->colors($literal->text),
            ...$this->literals->easings($literal->text),
            ...$this->literals->dimensions($literal->text),
        ];

        if (preg_match(self::COLOR_PROPERTY, $literal->context) === 1) {
            $found = [...$found, ...$this->literals->namedColors($literal->text)];
        }

        foreach ($found as $value) {
            $this->reportStyle($value['text'], $literal->offset + $value['offset'], $literal->text, $violations);
        }
    }

    private function checkStyleNumbers(string $code, int $start, ViolationCollector $violations): void
    {
        preg_match_all('/\b'.self::LENGTH_PROPERTY.'\s*:\s*(-?(?:\d*\.)?\d+)\s*(?=[,}\n]|$)/', $code, $matches, PREG_OFFSET_CAPTURE);

        foreach ($matches[1] as $index => [$number, $offset]) {
            if ((float) $number !== 0.0) {
                $this->reportStyle($number, $start + $offset, $matches[0][$index][0], $violations);
            }
        }
    }

    private function reportStyle(string $value, int $offset, string $snippet, ViolationCollector $violations): void
    {
        $violations->error('no-inline-style-literal', $offset, $snippet,
            "Inline style contains the literal `{$value}`.",
            'Pass a token (`var(--…)`) or a value computed at runtime.');
    }

    private function reportColor(string $color, int $offset, ViolationCollector $violations, string $snippet): void
    {
        $violations->error('no-raw-color', $offset, $snippet,
            "`{$color}` is a raw colour.",
            'Use a semantic colour utility, or declare a component token.');
    }

    /**
     * The whitespace-delimited word containing a match, usually the whole class.
     *
     * @param  array{text: string, offset: int}  $match
     */
    private static function wordAround(string $text, array $match): string
    {
        $before = strrev(substr($text, 0, $match['offset']));
        $start = $match['offset'] - strcspn($before, " \n\t");
        $end = $match['offset'] + strlen($match['text']);

        return substr($text, $start, $end - $start + strcspn($text, " \n\t", $end));
    }

    /**
     * Ranges of the `style={…}` attributes.
     *
     * @return list<array{int, int}>
     */
    private function styleAttributes(string $code): array
    {
        preg_match_all('/\bstyle=(\{(?:[^{}]++|(?1))*+\})/', $code, $matches, PREG_OFFSET_CAPTURE);

        return array_map(
            static fn (array $match): array => [$match[1], $match[1] + strlen($match[0])],
            $matches[1],
        );
    }

    /**
     * Custom properties the source sets itself: `[--x:…]`, `"--x": …`, `["--x" as string]: …`.
     *
     * @return array<string, true>
     */
    private function assignedVariables(string $content): array
    {
        preg_match_all('/--([\w-]+)(?:["\'`](?:\s+as\s+[\w.]+)?\s*\]?)?\s*:/', $content, $assigned);
        preg_match_all('/setProperty\(\s*["\'`]--([\w-]+)/', $content, $set);

        return array_fill_keys([...$assigned[1], ...$set[1]], true);
    }
}
