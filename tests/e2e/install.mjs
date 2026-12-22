import assert from 'node:assert/strict';
import { cp, glob, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

import { json } from './app.mjs';
import {
    assertEmpty,
    check,
    openPage,
    root,
    run,
    screenshot,
    serve,
    step,
} from './support.mjs';

const COMPONENTS = [
    '@base/button',
    '@base/dialog',
    '@base/sidebar',
    '@base/code-block',
    '@base/use-highlighted-code',
    '@base/chart',
    // Extends @base: its own item brings @base/card.
    '@glass/glass-card',
];
const PRESET = '@base/theme-ocean';
const PRESET_WITH_FONT = '@base/theme-sunset';

/** Where the aliases of consumer/components.json put each type of file. */
const DIRECTORIES = {
    'registry:ui': 'src/components/ui',
    'registry:hook': 'src/hooks',
    'registry:lib': 'src/lib',
};

/**
 * @param {{ origin: string }} app
 * @param {{ keep: boolean }} options
 */
export async function testInstallation(browser, app, { keep }) {
    const directory = await mkdtemp(join(tmpdir(), 'registry-consumer-'));
    const stock = await startStockRegistry();

    try {
        await install(browser, app, stock, directory);
    } finally {
        stock.close();

        if (keep) {
            console.log(`\nThe project is in ${directory}`);
        } else {
            await rm(directory, { recursive: true, force: true });
        }
    }
}

async function install(browser, app, stock, directory) {
    const stylesheet = join(directory, 'src/index.css');
    const readCss = async () => parseCss(await readFile(stylesheet, 'utf8'));
    const { dependencies } = JSON.parse(
        await readFile(join(root, 'package.json'), 'utf8'),
    );
    const cli = `shadcn@${dependencies.shadcn.match(/\d+/)[0]}`;
    const add = (names, ...flags) =>
        run('npx', ['--yes', cli, 'add', ...names, '--yes', ...flags], {
            cwd: directory,
            env: { REGISTRY_URL: stock.url },
        });

    await step('create a blank project', async () => {
        await cp(join(import.meta.dirname, 'consumer'), directory, {
            recursive: true,
        });
        const file = join(directory, 'components.json');
        const config = JSON.parse(await readFile(file, 'utf8'));
        config.registries = {
            '@base': `${app.origin}/r/base/{name}.json`,
            '@glass': `${app.origin}/r/glass/{name}.json`,
        };
        await writeFile(file, JSON.stringify(config, null, 4));
        await run('npm', ['install', '--no-audit', '--no-fund'], {
            cwd: directory,
        });
    });

    const items = await resolveItems(app, COMPONENTS);
    const components = items.filter((item) => item.files);

    await step(`${cli} add ${COMPONENTS.join(' ')}`, () => add(COMPONENTS));

    await check('files are at the aliases of the project', async () => {
        const expected = components.flatMap((item) =>
            item.files.map(
                (file) => `${DIRECTORIES[file.type]}/${basename(file.path)}`,
            ),
        );
        const installed = await installedFiles(directory);

        assert.deepEqual(new Set(installed), new Set(expected));
    });

    await check('imports are rewritten', () => assertRewritten(directory));

    await check('npm dependencies are installed', async () => {
        const manifest = JSON.parse(
            await readFile(join(directory, 'package.json'), 'utf8'),
        );
        const missing = items
            .flatMap((item) => item.dependencies ?? [])
            .filter((name) => !manifest.dependencies[name]);

        assertEmpty(missing, 'Missing from package.json:');
    });

    await check(
        'the stylesheet declares the tokens of every item',
        async () => {
            const css = await readCss();
            assertEmpty(
                items.flatMap((item) => missingVariables(item, css)),
                'Missing or different in the stylesheet:',
            );
        },
    );

    await check('every variable is declared', async () =>
        assertDeclared(directory, await readCss()),
    );

    await step(`${cli} add ${PRESET}`, () => add([PRESET]));

    await check('the preset overrides the tokens', async () => {
        const css = await readCss();
        const preset = await json(itemUrl(app, PRESET));

        assertEmpty(
            missingVariables(preset, css),
            'Missing or different in the stylesheet:',
        );
        assertEmpty(
            undeclaredReferences(css),
            'The stylesheet refers to variables it does not declare:',
        );
    });

    await step('the project typechecks and builds', async () => {
        await run('npx', ['tsc', '--noEmit'], { cwd: directory });
        await run('npx', ['vite', 'build'], { cwd: directory });
    });

    await testPage(browser, directory);

    await check(
        'a project keeps its own theme until it adds the tokens',
        async () => {
            // What `shadcn init` leaves, shortened.
            const stockTheme = `
                @import "tailwindcss";
                @import "tw-animate-css";
                @import "shadcn/tailwind.css";
                @custom-variant dark (&:is(.dark *));
                :root { --primary: oklch(0.6 0.2 30); }
                .dark { --primary: oklch(0.7 0.2 30); }
                @layer base {
                    * { @apply border-border outline-ring/50; }
                }
            `;
            await writeFile(stylesheet, stockTheme);

            await add(['@base/button'], '--overwrite');
            const kept = await readCss();
            assert.equal(kept.light.primary, 'oklch(0.6 0.2 30)');
            assert.equal(kept.dark.primary, 'oklch(0.7 0.2 30)');

            await add(['@base/tokens']);
            const tokens = await json(`${app.origin}/r/base/tokens.json`);
            assertEmpty(
                missingVariables(tokens, await readCss()),
                'Missing or different in the stylesheet:',
            );
        },
    );

    await check('stylesheets are imported once, fonts included', async () => {
        await add([PRESET_WITH_FONT]);
        const css = await readFile(stylesheet, 'utf8');
        const { css: rules } = await json(`${app.origin}/r/base/tokens.json`);
        const preset = await json(itemUrl(app, PRESET_WITH_FONT));
        const imports = [...css.matchAll(/@import\s+["']([^"']+)["']/g)].map(
            ([, name]) => name,
        );
        const expected = Object.keys({ ...rules, ...preset.css })
            .filter((rule) => rule.startsWith('@import'))
            .map((rule) => rule.split('"')[1]);

        assert.deepEqual(
            imports.sort(),
            ['tailwindcss', ...expected].sort(),
            'imports of the stylesheet',
        );
        assert.equal(
            css.match(/@apply\s+border-border/g).length,
            1,
            'base rules of the stylesheet',
        );
    });

    await check('every item installs and typechecks', async () => {
        const index = await json(`${app.origin}/r/base/registry.json`);
        const names = index.items
            .filter((item) => item.type !== 'registry:theme')
            .map((item) => `@base/${item.name}`);

        await add([...names, '@glass/glass-card'], '--overwrite');
        await assertRewritten(directory);
        await assertDeclared(directory, await readCss());
        await run('npx', ['tsc', '--noEmit'], { cwd: directory });
    });

    await check('nothing comes from the shadcn registry', () => {
        assertEmpty(stock.unexpected, `Requested from ui.shadcn.com:`);
    });
}

async function testPage(browser, directory) {
    const { origin } = await step('serve the built project', () =>
        serve(
            join(directory, 'node_modules/.bin/vite'),
            (port) => [
                'preview',
                '--host',
                '127.0.0.1',
                '--port',
                String(port),
                '--strictPort',
            ],
            { cwd: directory },
        ),
    );
    const { page, problems } = await openPage(browser);
    const button = page.getByRole('button', { name: 'Save changes' });
    const background = (element) =>
        element.evaluate((node) => getComputedStyle(node).backgroundColor);
    /** Computed value of a property set to `value`. */
    const resolve = (property, value) =>
        page.evaluate(
            ([name, text]) => {
                const probe = document.body.appendChild(
                    document.createElement('div'),
                );
                probe.style.setProperty(name, text);
                const computed = getComputedStyle(probe).getPropertyValue(name);
                probe.remove();

                return computed;
            },
            [property, value],
        );
    const color = (token) => resolve('background-color', `var(--${token})`);
    let light;

    await check('components are styled by the tokens', async () => {
        await page.goto(origin, { waitUntil: 'networkidle' });
        await button.waitFor();
        await screenshot(page, 'consumer-light');
        light = await background(button);

        assert.equal(light, await color('primary'), 'button background');
        assert.equal(light, await color('blue-700'), 'primary of the preset');
        assert.equal(
            await button.evaluate(
                (node) => getComputedStyle(node).borderRadius,
            ),
            await resolve('border-radius', 'var(--radius-md)'),
            'button radius',
        );
        assert.equal(
            await page
                .locator('[data-slot=sidebar-container]')
                .evaluate((node) => getComputedStyle(node).width),
            await resolve('width', 'var(--sidebar-panel-width)'),
            'sidebar width',
        );
        assert.equal(
            await page.locator('.recharts-bar-rectangle').count(),
            3,
            'bars of the chart',
        );
        assert.equal(
            await page
                .locator('.recharts-text')
                .first()
                .evaluate((node) => getComputedStyle(node).fill),
            await resolve('fill', 'var(--muted-foreground)'),
            'axis labels of the chart',
        );
        assert.ok(
            await page.evaluate(() =>
                [...document.fonts].some(
                    (font) =>
                        font.family.includes('Inter') &&
                        font.status === 'loaded',
                ),
            ),
            'The Inter font is not loaded.',
        );
    });

    await check('code is highlighted with the syntax tokens', async () => {
        const lines = page.locator('[data-slot=code-block-content]');
        const colorOf = (text) =>
            lines
                .locator('span[style]', { hasText: text })
                .evaluate((node) => getComputedStyle(node).color);

        for (const [text, token] of [
            ['const', 'syntax-token-keyword'],
            ['"team"', 'syntax-token-string-expression'],
            ['Three seats', 'syntax-token-comment'],
        ]) {
            assert.equal(await colorOf(text), await color(token), text);
        }
    });

    await check('an extending registry reuses the components', async () => {
        const card = page.locator('[data-slot=glass-card]');

        assert.equal(await background(card), await color('glass'));
        assert.equal(
            await card.evaluate(
                (node) => getComputedStyle(node).backdropFilter,
            ),
            await resolve('backdrop-filter', 'blur(var(--glass-blur-md))'),
        );
        assert.equal(
            await card.evaluate((node) => getComputedStyle(node).borderRadius),
            await resolve('border-radius', 'var(--card-radius)'),
            'radius of the base card',
        );
    });

    await check('the dialog opens and closes', async () => {
        await page.getByRole('button', { name: 'Open dialog' }).click();
        const dialog = page.getByRole('dialog', { name: 'Invite teammates' });
        await dialog.waitFor();
        await screenshot(page, 'consumer-dialog');
        assert.equal(
            await background(dialog),
            await color('popover'),
            'dialog background',
        );
        // `data-open:animate-in`: a variant of shadcn/tailwind.css and a utility of tw-animate-css.
        assert.equal(
            await dialog.evaluate(
                (node) => getComputedStyle(node).animationName,
            ),
            'enter',
            'dialog animation',
        );
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'detached' });
    });

    await check('dark mode changes the colours', async () => {
        const body = page.locator('body');
        const lightBody = await background(body);
        await page.evaluate(() =>
            document.documentElement.classList.add('dark'),
        );
        const primary = await color('primary');
        // The button transitions to its new colour.
        await page.waitForFunction(
            ([node, expected]) =>
                getComputedStyle(node).backgroundColor === expected,
            [await button.elementHandle(), primary],
        );
        await screenshot(page, 'consumer-dark');

        assert.notEqual(primary, light, 'primary');
        assert.notEqual(await background(body), lightBody, 'page background');
    });

    await check('the page reports no errors', () => {
        assertEmpty(problems, 'The page reported errors.');
    });

    await page.close();
}

/**
 * Stands for ui.shadcn.com. The CLI reads the base colour named by components.json from it whenever
 * it copies a file; any other request means that an item depends on a stock component.
 */
async function startStockRegistry() {
    const unexpected = [];
    const server = createServer((request, response) => {
        const isBaseColor = request.url === '/colors/neutral.json';

        if (!isBaseColor) {
            unexpected.push(request.url);
        }

        response
            .writeHead(isBaseColor ? 200 : 404, {
                'content-type': 'application/json',
            })
            .end(
                JSON.stringify({
                    inlineColors: { light: {}, dark: {} },
                    cssVars: { theme: {}, light: {}, dark: {} },
                    inlineColorsTemplate: '',
                    cssVarsTemplate: '',
                }),
            );
    });
    await new Promise((fulfil) => server.listen(0, '127.0.0.1', fulfil));

    return {
        url: `http://127.0.0.1:${server.address().port}`,
        unexpected,
        close: () => server.close(),
    };
}

/** Address of `@registry/item`. */
function itemUrl(app, name) {
    return `${app.origin}/r/${name.slice(1)}.json`;
}

/** The items installed by `add`, dependencies included. */
async function resolveItems(app, names) {
    const items = new Map();
    const queue = [...names];

    while (queue.length > 0) {
        const name = queue.pop();

        if (!items.has(name)) {
            const item = await json(itemUrl(app, name));
            items.set(name, item);
            queue.push(...(item.registryDependencies ?? []));
        }
    }

    return [...items.values()];
}

/** The files written by the CLI, not the page of the project. */
async function installedFiles(directory) {
    const files = await Array.fromAsync(
        glob('src/**/*.{ts,tsx}', { cwd: directory }),
    );

    return files.filter((file) => file !== 'src/main.tsx');
}

async function assertRewritten(directory) {
    const problems = [];

    for (const file of await installedFiles(directory)) {
        const content = await readFile(join(directory, file), 'utf8');
        const match = content.match(/.*(?:@\/registry\/|registry\/\w+\/).*/);

        if (match) {
            problems.push(`${file}: ${match[0].trim()}`);
        }
    }

    assertEmpty(problems, 'Paths of this repository were left in:');
}

function parseCss(css) {
    const block = (selector) => {
        const variables = {};

        for (const [, body] of css.matchAll(
            new RegExp(`(?:^|\\n)\\s*${selector}\\s*\\{([^}]*)\\}`, 'g'),
        )) {
            for (const [, name, value] of body.matchAll(
                /--([\w-]+)\s*:\s*([^;]+);/g,
            )) {
                variables[name] = normalize(value);
            }
        }

        return variables;
    };

    return {
        theme: block('@theme inline'),
        light: block(':root'),
        dark: block('\\.dark'),
    };
}

const normalize = (value) =>
    value.replaceAll('"', "'").replace(/\s+/g, ' ').trim();

function missingVariables(item, css) {
    return Object.entries(item.cssVars ?? {}).flatMap(([mode, variables]) =>
        Object.entries(variables)
            .filter(([name, value]) => css[mode][name] !== normalize(value))
            .map(
                ([name, value]) =>
                    `${item.name}, ${mode}: --${name} is ${css[mode][name]} instead of ${value}`,
            ),
    );
}

function undeclaredReferences(css) {
    return ['theme', 'light', 'dark'].flatMap((mode) =>
        Object.entries(css[mode]).flatMap(([name, value]) =>
            [...value.matchAll(/var\(\s*--([\w-]+)/g)]
                .filter(([, reference]) => !(reference in css.light))
                .map(
                    ([, reference]) =>
                        `${mode}: --${name} refers to --${reference}`,
                ),
        ),
    );
}

/** Every `var(--x)` and `(--x)` of the installed files must exist in the project. */
async function assertDeclared(directory, css) {
    const lint = JSON.parse(
        await run('php', [
            'artisan',
            'tinker',
            '--execute=echo json_encode(config("registry.lint"));',
        ]),
    );
    const provided = new RegExp(
        `^(?:${[...lint.runtime_variables, ...lint.tailwind_variables]
            .map((pattern) => pattern.replaceAll('*', '.*'))
            .join('|')})$`,
    );
    const problems = undeclaredReferences(css);

    for (const file of await installedFiles(directory)) {
        const content = await readFile(join(directory, file), 'utf8');
        const assigned = new Set(
            Array.from(
                content.matchAll(
                    /--([\w-]+)(?=["'`]?(?:\s+as\s+\w+)?\]?\s*:)/g,
                ),
                ([, name]) => name,
            ),
        );
        const references = new Set(
            Array.from(
                content.matchAll(
                    /(?:var\(|[(:])\s*--([a-z][\w-]*)\s*(?=[),])/gi,
                ),
                ([, name]) => name,
            ),
        );

        for (const name of references) {
            if (
                !assigned.has(name) &&
                !(name in css.light) &&
                !(name in css.theme) &&
                !provided.test(name)
            ) {
                problems.push(`${file}: --${name}`);
            }
        }
    }

    assertEmpty(problems, 'Undeclared variables:');
}
