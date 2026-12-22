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
    ['item use-mobile', '/registries/base/items/use-mobile'],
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
                const crashed = await Promise.all(
                    page
                        .frames()
                        .map((frame) =>
                            frame
                                .getByText('This demo threw while rendering')
                                .count(),
                        ),
                );
                assert.ok(
                    crashed.every((count) => count === 0),
                    `A demo of ${path} threw while rendering.`,
                );
                assertEmpty(problems, `${path} reported errors.`);
            } finally {
                await page.close();
            }
        });
    }

    await check('overlays stay inside the preview', async () => {
        const { page, problems } = await openPage(browser);

        try {
            await page.goto(`${app.origin}/registries/base/items/dialog`);
            const preview = page.frameLocator('iframe');
            await preview.getByRole('button').first().click();
            await preview.getByRole('dialog').waitFor();
            assert.equal(await page.getByRole('dialog').count(), 0);

            await page.getByRole('button', { name: /switch to dark/i }).click();
            await preview.locator('html.dark').waitFor({ state: 'attached' });
            assertEmpty(problems, 'The page reported errors.');
        } finally {
            await page.close();
        }
    });

    await check('two registries are browsed side by side', async () => {
        const { page, problems } = await openPage(browser);

        try {
            for (const path of [
                '',
                '/tokens?token=glass',
                '/items/glass-card',
            ]) {
                await page.goto(`${app.origin}/registries/glass${path}`, {
                    waitUntil: 'networkidle',
                });
                await page.getByText('@base').first().waitFor();
            }

            await page.getByRole('tab', { name: 'Install' }).click();
            const install = page.getByRole('tabpanel', { name: 'Install' });
            await install.getByText('/r/base/{name}.json').waitFor();
            await install.getByText('/r/glass/{name}.json').waitFor();
            assertEmpty(problems, 'The page reported errors.');
        } finally {
            await page.close();
        }
    });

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
