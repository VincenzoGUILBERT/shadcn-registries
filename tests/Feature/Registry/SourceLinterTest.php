<?php

use App\Registry\Lint\LintReport;

dataset('allowed classes', [
    'p-4 gap-2 text-sm rounded-md shadow-sm opacity-50',
    'bg-primary/80 text-primary hover:bg-background',
    'bg-transparent text-current border-inherit',
    'w-3/4 -translate-x-1/2 size-2.5 aspect-square',
    'rounded-(--button-radius) duration-(--duration-fast) z-(--z-popover)',
    'text-(color:--primary) text-(length:--radius)',
    'data-[state=open]:p-4 aria-[haspopup]:p-4 not-aria-[haspopup]:p-4',
    "[&_svg:not([class*='size-'])]:size-4",
    'has-data-[icon=inline-end]:pr-2 has-[>svg]:pr-2',
    'group-data-[x=y]/name:flex peer-data-[size=10px]/menu:flex',
    'supports-[backdrop-filter]:bg-primary/60',
    'max-[600px]:hidden [@media(min-width:40rem)]:flex',
    '[&_line[stroke=\'#ccc\']]:stroke-primary',
    'min-w-(--anchor-width) max-h-(--available-height) origin-(--transform-origin)',
    'w-(--sidebar-width) [--sidebar-width:--spacing(4)]',
    '[--cell-size:--spacing(8)] size-[--cell-size] size-(--cell-size)',
    'w-[calc(var(--radius)+(--spacing(4)))]',
    'translate-x-[-50%] h-[calc(100dvh-100%)] w-[50vw] max-h-[80svh]',
    'grid-cols-[auto_1fr] grid-rows-[minmax(0,1fr)] line-clamp-[3]',
    'bg-[color-mix(in_oklch,var(--primary),var(--background)_5%)]',
    'bg-[oklch(from_var(--primary)_l_c_h/50%)] bg-[rgb(from_var(--primary)_r_g_b_/_0.5)]',
    'transition-[width,height] will-change-[transform] [interpolate-size:allow-keywords]',
    'ease-(--duration-fast) ease-in-out ease-linear [scale:0.9]',
    'bg-[linear-gradient(to_right,var(--primary),transparent_50%)]',
    'h-[calc(100%+0px)] m-(--radius,0px)',
    'duration-initial duration-0 z-auto',
    'content-[\'white\'] bg-[url(#abc)]',
    'w-(--container-sm) text-(length:--text-sm) p-(--spacing)',
    'grid-cols-[1fr_max-content] flex-[2]',
]);

test('token based classes are accepted', function (string $classes) {
    expect(lintSource('<div className="'.$classes.'" />'))->toBe([]);
})->with('allowed classes');

test('hard-coded classes are rejected', function (string $class, string $rule, ?string $suggestion = null) {
    $violations = lintSource('<div className="flex '.$class.'" />');

    expect($violations)->toHaveCount(1)
        ->and($violations[0]->rule)->toBe($rule)
        ->and($violations[0]->severity)->toBe('error')
        ->and($violations[0]->line)->toBe(1);

    if ($suggestion !== null) {
        expect($violations[0]->suggestion)->toBe($suggestion);
    }
})->with([
    ['bg-blue-500', 'no-raw-color'],
    ['dark:hover:border-t-zinc-950/50', 'no-raw-color'],
    ['text-white', 'no-raw-color'],
    ['bg-black/50', 'no-raw-color'],
    ['bg-[#fff]', 'no-raw-color'],
    ['bg-[rgb(0_0_0/50%)]', 'no-raw-color'],
    ['text-[oklch(0.5_0.2_30)]', 'no-raw-color'],
    ['bg-[oklch(from_var(--primary)_0.93_c_h)]', 'no-raw-color'],
    ['bg-[oklch(from_var(--primary)_l_calc(c*0.4)_h)]', 'no-raw-color'],
    ['bg-[oklch(var(--radius)_0.2_30)]', 'no-raw-color'],
    ['bg-[red]', 'no-raw-color'],
    ['ease-[cubic-bezier(0.4,0,0.2,1)]', 'no-hardcoded-easing', 'Use `ease-standard`, or an easing token through `ease-(--…)`.'],
    ['ease-[steps(4,end)]', 'no-hardcoded-easing'],
    ['data-open:ease-[linear(0,0.5,1)]', 'no-hardcoded-easing'],
    ['[transition:opacity_var(--duration-fast)_cubic-bezier(0.22,1,0.36,1)]', 'no-hardcoded-easing'],
    ['[color:white]', 'no-raw-color'],
    ['p-[13px]', 'no-arbitrary-literal', 'p-3.25'],
    ['translate-y-[-2.5rem]', 'no-arbitrary-literal', '-translate-y-10'],
    ['text-[0.8rem]', 'no-arbitrary-literal'],
    ['rounded-[min(var(--radius-md),8px)]', 'no-arbitrary-literal'],
    ['w-[calc(100%-2px)]', 'no-arbitrary-literal'],
    ['h-[calc(100dvh-1rem)]', 'no-arbitrary-literal'],
    ['w-(--radius,8px)', 'no-arbitrary-literal'],
    ['shadow-[0_0_0_1px_var(--primary)]', 'no-arbitrary-literal'],
    ['duration-[200ms]', 'no-arbitrary-literal'],
    ['rotate-[45deg]', 'no-arbitrary-literal'],
    ['md:[--gap:8px]', 'no-arbitrary-literal'],
    ['tracking-[.2em]!', 'no-arbitrary-literal'],
    ['duration-200', 'no-hardcoded-duration', 'duration-(--duration-fast)'],
    ['data-open:duration-450', 'no-hardcoded-duration', 'duration-(--duration-slow)'],
    ['delay-150', 'no-hardcoded-duration', 'delay-(--duration-fast)'],
    ['z-10', 'no-hardcoded-z-index', 'z-(--z-popover)'],
    ['-z-10', 'no-hardcoded-z-index'],
    ['focus:z-[100]', 'no-hardcoded-z-index'],
    ['bg-(--nope)', 'unknown-token'],
    ['w-[calc(var(--nope)*2)]', 'unknown-token'],
    ['rounded-(--button-radus)', 'unknown-token', 'Did you mean `--button-radius`?'],
    ['bg-(--neutral-0)', 'no-primitive-reference'],
    ['bg-[var(--neutral-0)]', 'no-primitive-reference'],
]);

test('a shadow holding a colour and lengths breaks both rules', function () {
    expect(rules(lintSource('cn("shadow-[0_0_4px_#000]")')))->toEqualCanonicalizing(['no-raw-color', 'no-arbitrary-literal']);
});

test('sources without hard-coded values are accepted', function (string $source) {
    expect(lintSource($source))->toBe([]);
})->with([
    'comment' => ['// bg-white #fff'],
    'fragment link' => ['<a href="#abc">a</a>'],
    'order number' => ['<Cell value="Order #1234" />'],
    'import path' => ['import { a } from "@/registry/base/ui/button"'],
    'runtime colour' => ['const c = `rgb(${r} ${g} 0)`'],
    'runtime template' => ['cn(`w-[${width}px] bg-(--color-${key})`)'],
    'variable set through style' => ['<i style={{ "--size": size }} className="w-(--size)" />'],
    'variable set with a cast' => ['<i style={{ ["--size" as string]: size }} className="w-(--size)" />'],
    'variable set imperatively' => ['node.style.setProperty("--size", size); cn("w-(--size)")'],
    'chart colour' => ['const config = { desktop: { label: "Desktop" } }; <Bar fill="var(--color-desktop)" />'],
    'token styles' => ['<i style={{ color: "var(--primary)", width: `${width}px`, top: 0, opacity: 0.5, width: "50%" }} />'],
    'percentage size' => ['<Panel defaultSize="25%" />'],
    'text props' => ['<Step description="8.1s" title="12px" label={wide ? "3rem" : "2rem"} />'],
    'text constant' => ['const elapsed = "8.1s"; const steps = [{ label: "2.4s" }]; <p>{elapsed}</p>'],
    'current colour' => ['<path fill="currentColor" stroke="none" />'],
]);

test('hard-coded values outside classes are rejected', function (string $source, string $rule) {
    expect(rules(lintSource($source)))->toBe([$rule]);
})->with([
    'hex string' => ['const accent = "#ff0000"', 'no-raw-color'],
    'CSS string' => ['const shadow = "0 0 #000"', 'no-raw-color'],
    'function in template' => ['const c = `hsl(10 20% 30% / ${alpha})`', 'no-raw-color'],
    'SVG attribute' => ['<path fill="white" />', 'no-raw-color'],
    'style colour' => ['<i style={{ color: "#fff" }} />', 'no-inline-style-literal'],
    'style colour keyword' => ['<i style={{ background: "red" }} />', 'no-inline-style-literal'],
    'style length' => ['<i style={{ width: "12px" }} />', 'no-inline-style-literal'],
    'style easing' => ['<i style={{ transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)" }} />', 'no-inline-style-literal'],
    'easing constant' => ['const curve = "cubic-bezier(0.4, 0, 0.2, 1)"', 'no-hardcoded-easing'],
    'style number' => ['<i style={{ marginTop: 12 }} />', 'no-inline-style-literal'],
    'style z-index' => ['<i style={{ ...rest, zIndex: 50 }} />', 'no-inline-style-literal'],
    'conditional style' => ['<i style={open ? { height: "1rem" } : undefined} />', 'no-inline-style-literal'],
    'application import' => ['import { a } from "@/components/a"', 'invalid-import'],
    'relative import' => ['import { a } from "./a"', 'invalid-import'],
    'import from a registry that is not extended' => ['import { a } from "@/registry/glass/ui/a"', 'invalid-import'],
]);

test('a dimension that reaches a style is a warning', function (string $source) {
    $violations = lintSource($source);

    expect($violations)->toHaveCount(1)
        ->and($violations[0]->rule)->toBe('no-inline-style-literal')
        ->and($violations[0]->severity)->toBe('warning');
})->with([
    'custom property' => ['const WIDTH = "16rem"; <i style={{ "--size": WIDTH }} className="w-(--size)" />'],
    'cast custom property' => ['const WIDTH = "16rem"; <i style={{ ["--size" as string]: WIDTH }} className="w-(--size)" />'],
    'typed constant' => ['const WIDTH: string = "16rem"; <i style={{ width: WIDTH }} />'],
    'conditional constant' => ['const size = open ? "16rem" : side; <i style={{ width: size }} />'],
    'default prop' => ['function A({ size = "16rem" }) { return <i style={{ maxWidth: size }} /> }'],
    'set imperatively' => ['const DELAY = "150ms"; node.style.setProperty("--delay", DELAY)'],
    'set directly' => ['node.style.setProperty("--delay", "150ms")'],
    'style object' => ['const style = { width: "16rem" }'],
    'length attribute' => ['<Image width="16rem" />'],
]);

test('references glued to an underscore are read', function () {
    expect(lintSource('cn("[transition:transform_var(--duration-fast)_ease-out,opacity_var(--duration-fast)]")'))->toBe([])
        ->and(rules(lintSource('cn("[transition:transform_var(--typo-fast)_ease-out]")')))->toBe(['unknown-token'])
        ->and(rules(lintSource('cn("[transition:transform_var(--duration-10)_ease-out]")')))->toBe(['unknown-token'])
        ->and(rules(lintSource('cn("h-[calc(100%-var(--typo-gap))]")')))->toBe(['unknown-token']);
});

/**
 * @return array{list<string>, int} broken rules and number of ignored violations
 */
function lintDemo(string $source, string $directory = 'demos'): array
{
    $report = new LintReport(lintSource($source, "{$directory}/source.tsx"));

    return [rules($report->violations), count($report->ignored)];
}

test('a demo may display a raw value when it says why', function () {
    $note = "// token-lint-ignore no-raw-color -- Code sample.\n";

    expect(lintDemo('const sample = "color: #ccc"'))->toBe([['no-raw-color'], 0])
        ->and(lintDemo("{$note}const sample = \"color: #ccc\""))->toBe([[], 1])
        ->and(lintDemo("{$note}const sample =\n    \"color: #ccc\""))->toBe([[], 1])
        ->and(lintDemo("{$note}const sample = `a {\n  color: #ccc;\n}`"))->toBe([[], 1])
        ->and(lintDemo("<p>\n{/* token-lint-ignore no-raw-color -- Linter output. */}\n{'#ccc is a raw colour'}</p>"))->toBe([[], 1]);
});

test('an annotation covers one rule and one line', function () {
    $note = "// token-lint-ignore no-raw-color -- Code sample.\n";

    expect(lintDemo("{$note}const a = \"#ccc\"\nconst b = \"#ddd\""))->toBe([['no-raw-color'], 1])
        ->and(lintDemo("{$note}\n\nconst a = \"#ccc\""))->toBe([['invalid-ignore', 'no-raw-color'], 0])
        ->and(lintDemo("{$note}const a = \"#ccc p-[3px]\""))->toBe([['no-arbitrary-literal'], 1]);
});

test('an annotation cannot hide a painted value', function (string $code) {
    expect(lintDemo("// token-lint-ignore no-raw-color -- Because.\n{$code}"))->toBe([['invalid-ignore', 'no-raw-color'], 0]);
})->with([
    '<i className="bg-[#ccc]" />',
    '<i className={"bg-white"} />',
    'cn("bg-white")',
    '<path fill="#ccc" />',
]);

test('void annotations are errors and hide nothing', function (string $annotation, string $directory = 'demos') {
    expect(lintDemo("// {$annotation}\nconst a = \"#ccc\"", $directory))->toBe([['invalid-ignore', 'no-raw-color'], 0]);
})->with([
    'no reason' => ['token-lint-ignore no-raw-color'],
    'empty reason' => ['token-lint-ignore no-raw-color -- '],
    'no rule' => ['token-lint-ignore -- Code sample.'],
    'rule that cannot be ignored' => ['token-lint-ignore unknown-token -- Code sample.'],
    'component' => ['token-lint-ignore no-raw-color -- Code sample.', 'ui'],
    'helper' => ['token-lint-ignore no-raw-color -- Code sample.', 'lib'],
]);

test('an annotation that hides nothing is an error', function () {
    expect(lintDemo("// token-lint-ignore no-raw-color -- Code sample.\nconst a = \"plain\""))->toBe([['invalid-ignore'], 0])
        ->and(lintDemo('const a = "// token-lint-ignore no-raw-color"'))->toBe([[], 0]);
});

test('violations point to the offending class', function () {
    $violations = lintSource("const a = cva(\n  \"flex dark:p-[13px]\"\n)");

    expect($violations[0])
        ->line->toBe(2)
        ->column->toBe(17)
        ->snippet->toBe('dark:p-[13px]')
        ->file->toBe('source.tsx');
});
