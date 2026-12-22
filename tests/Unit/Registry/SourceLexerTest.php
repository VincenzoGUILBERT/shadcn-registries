<?php

use App\Registry\Source\ClassToken;
use App\Registry\Source\SourceFile;
use App\Registry\Source\SourceLexer;
use App\Registry\Source\StringLiteral;
use App\Registry\Source\ThemeUtilities;

function literalsOf(string $source): array
{
    return array_map(
        fn (StringLiteral $literal): string => preg_replace('/\x01+/', '…', $literal->text),
        SourceLexer::tokenize($source)['literals'],
    );
}

test('literals are extracted', function (string $source, array $expected) {
    expect(literalsOf($source))->toBe($expected);
})->with([
    'quotes' => ['a("x", \'y\')', ['x', 'y']],
    'escaped quotes' => ['a("x\"y")', ['x\"y']],
    'comments' => ["// 'a'\n/* \"b\" */ 'c'", ['c']],
    'JSX comments' => ['<p>{/* "a" */}{"b"}</p>', ['b']],
    'apostrophe in JSX text' => ['<p>Don\'t</p><p className="a" />', ['a']],
    'multi-line JSX attribute' => ["<p className=\"a\n b\" />", ["a\n b"]],
    'template with interpolation' => ['`a ${b ? "c" : `d ${"e"}`} f`', ['a … f', 'c', 'd …', 'e']],
    'object in interpolation' => ['`${fn({ a: "b" })}` + "c"', ['…', 'b', 'c']],
    'regular expression' => ['x.replace(/["\'`]/g, "a")', ['a']],
    'division' => ['a / b; "c" / d', ['c']],
    'closing tag' => ['<b>a</b>{"c"}', ['c']],
    'URL in JSX text' => ['<p>https://example.com {"a"}</p>', ['a']],
]);

test('offsets point to the source', function () {
    $source = "const a = `\${x} é b`\nconst c = 'dd'";
    $literal = SourceLexer::tokenize($source)['literals'][1];

    expect(substr($source, $literal->offset, 2))->toBe('dd')
        ->and((new SourceFile('a.ts', $source))->positionAt($literal->offset))->toBe([2, 12]);
});

test('variants are separated from the utility', function (string $class, string $utility) {
    expect(ClassToken::parse($class, 0)->utility)->toBe($utility);
})->with([
    ['p-4', 'p-4'],
    ['dark:hover:bg-primary/80', 'bg-primary/80'],
    ['data-[state=open]:p-4', 'p-4'],
    ["[&_svg:not([class*='size-'])]:size-4", 'size-4'],
    ['group-data-[x=y]/name:flex', 'flex'],
    ['supports-[backdrop-filter:blur(0)]:flex', 'flex'],
    ['text-(color:--x)', 'text-(color:--x)'],
    ['md:[mask:none]', '[mask:none]'],
    ['-z-10', 'z-10'],
    ['hover:!p-4', 'p-4'],
    ['p-4!', 'p-4'],
]);

test('arbitrary values are extracted', function (string $class, array $values) {
    expect(array_column(ClassToken::parse($class, 0)->arbitraryValues(), 'text'))->toBe($values);
})->with([
    ['w-[13px]', ['13px']],
    ['w-[calc((1px+2px)*3)]', ['calc((1px+2px)*3)']],
    ['bg-(--x)/[0.5]', ['--x', '0.5']],
    ['[--gap:8px]', ['--gap:8px']],
    ['data-[state=open]:p-4', []],
    ['calc(1px)', []],
]);

test('utilities are mapped to theme variables', function (string $utility, string $variable) {
    expect(ThemeUtilities::themeVariablesOf($utility))->toContain($variable);
})->with([
    ['bg-primary', 'color-primary'],
    ['bg-primary/80', 'color-primary'],
    ['border-t-primary-foreground', 'color-primary-foreground'],
    ['rounded-tl-md', 'radius-md'],
    ['shadow-raised', 'shadow-raised'],
    ['font-sans', 'font-sans'],
    ['backdrop-blur-glass', 'blur-glass'],
    ['ease-standard', 'ease-standard'],
]);
