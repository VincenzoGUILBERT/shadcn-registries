import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';

import { assertEmpty, check, openPage, root, screenshot } from './support.mjs';

const source = join(root, 'resources/js/registry/base');

const pages = [
    ['overview', '/'],
    ['registry', '/registries/base'],
    ['item button', '/registries/base/items/button'],
    ['item dialog', '/registries/base/items/dialog'],
    ['item sidebar', '/registries/base/items/sidebar'],
    ['item chart', '/registries/base/items/chart'],
    ['tokens', '/registries/base/tokens'],
    ['lint', '/lint'],
    ['studio', '/studio'],
];

/** @param {{ origin: string, log: () => string }} app */
export async function testApplication(browser, app) {
    for (const [name, path] of pages) {
        await check(`${name} renders without errors`, async () => {
            const { page, problems } = await openPage(browser);

            try {
                const response = await page.goto(app.origin + path, {
                    waitUntil: 'networkidle',
                });
                await screenshot(page, `app-${name.replace(' ', '-')}`);
                assert.equal(
                    response.status(),
                    200,
                    `${path} returned ${response.status()}\n${app.log().slice(-3000)}`,
                );
                await page.locator('main').first().waitFor();
                assert.equal(
                    await page
                        .getByText('This demo threw while rendering')
                        .count(),
                    0,
                    `A demo of ${path} threw while rendering.`,
                );
                assertEmpty(problems, `${path} reported errors.`);
            } finally {
                await page.close();
            }
        });
    }

    await check('the index lists every item', async () => {
        const index = await json(`${app.origin}/r/base/registry.json`);
        const items = await names('items');
        const themes = await names('themes');

        assert.deepEqual(
            index.items.map((item) => item.name).sort(),
            [
                'tokens',
                ...items,
                ...themes.map((theme) => `theme-${theme}`),
            ].sort(),
        );
    });

    await check('every item of the index is served', async () => {
        const index = await json(`${app.origin}/r/base/registry.json`);
        const problems = [];

        for (const { name } of index.items) {
            try {
                const item = await json(`${app.origin}/r/base/${name}.json`);
                assert.equal(item.name, name);
                assert.ok(
                    (item.files ?? []).every((file) => file.content),
                    'a file has no content',
                );
            } catch (error) {
                problems.push(`${name}: ${error.message}`);
            }
        }

        assertEmpty(problems, 'Some items are not usable.');
    });
}

export async function json(url) {
    const response = await fetch(url);
    assert.equal(response.status, 200, `${url} returned ${response.status}`);

    return response.json();
}

async function names(directory) {
    const files = await readdir(join(source, directory));

    return files.map((file) => basename(file, '.json'));
}
