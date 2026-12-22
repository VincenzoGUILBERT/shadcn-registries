/**
 * End-to-end tests: the application in a browser, then its registry installed in a blank project by
 * the real shadcn CLI. Usage: `npm run test:e2e -- [--keep]`, `--keep` leaves the project on disk.
 */
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { testApplication } from './app.mjs';
import { testInstallation } from './install.mjs';
import {
    artifacts,
    failed,
    launchBrowser,
    root,
    run,
    serve,
    step,
    stopAll,
} from './support.mjs';

const startedAt = performance.now();
let browser;
let registries;

for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
        stopAll();
        process.exit(1);
    });
}

try {
    await rm(artifacts, { recursive: true, force: true });
    console.log('\nSetup');

    if (await isBuildStale()) {
        await step('build the assets', () => run('npm', ['run', 'build']));
    }

    registries = await mkdtemp(join(tmpdir(), 'registries-'));
    await cp(join(root, 'resources/js/registry'), registries, {
        recursive: true,
        filter: (source) => !source.endsWith('_drafts'),
    });
    await cp(join(import.meta.dirname, 'registries'), registries, {
        recursive: true,
    });

    browser = await step('launch the browser', launchBrowser);
    const app = await step('start the application', () =>
        serve(
            'php',
            (port) => [
                '-S',
                `127.0.0.1:${port}`,
                '-t',
                'public',
                'tests/e2e/server.php',
            ],
            {
                path: '/up',
                env: {
                    APP_ENV: 'local',
                    APP_KEY: `base64:${randomBytes(32).toString('base64')}`,
                    BOOST_BROWSER_LOGS_WATCHER: 'false',
                    CACHE_STORE: 'array',
                    LOG_CHANNEL: 'stderr',
                    PHP_CLI_SERVER_WORKERS: '4',
                    REGISTRY_PATH: registries,
                    SESSION_DRIVER: 'array',
                },
            },
        ),
    );

    console.log('\nApplication');
    await testApplication(browser, app);

    console.log('\nInstallation in another project');
    await testInstallation(browser, app, {
        keep: process.argv.includes('--keep'),
    });
} catch (error) {
    if (failed().length === 0) {
        console.error(error);
    } else {
        console.error(`\n${error.message}`);
    }

    process.exitCode = 1;
} finally {
    await browser?.close();
    stopAll();

    if (registries) {
        await rm(registries, { recursive: true, force: true });
    }
}

const seconds = ((performance.now() - startedAt) / 1000).toFixed(0);

if (failed().length > 0) {
    console.error(`\n${failed().length} failed in ${seconds}s:`);
    failed().forEach((name) => console.error(`  - ${name}`));
    process.exitCode = 1;
} else if (!process.exitCode) {
    console.log(`\nPassed in ${seconds}s.`);
}

/** Whether a source is newer than the last build. */
async function isBuildStale() {
    const manifest = join(root, 'public/build/manifest.json');

    if (!existsSync(manifest)) {
        return true;
    }

    const { mtimeMs: builtAt } = await stat(manifest);
    const sources = await readdir(join(root, 'resources'), {
        recursive: true,
        withFileTypes: true,
    });
    const times = await Promise.all(
        sources
            .filter((entry) => entry.isFile())
            // Written by the build itself.
            .filter((entry) => entry.name !== 'registry.generated.css')
            .filter(
                (entry) =>
                    !/js\/(actions|routes|wayfinder|registry\/_drafts)(\/|$)/.test(
                        entry.parentPath,
                    ),
            )
            .map((entry) => stat(join(entry.parentPath, entry.name))),
    );

    return times.some(({ mtimeMs }) => mtimeMs > builtAt);
}
