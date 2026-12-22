import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

export const root = resolve(import.meta.dirname, '../..');
export const artifacts = join(import.meta.dirname, 'artifacts');

const MINUTE = 60_000;
const servers = new Set();
const failures = [];

/** `npm run` exports settings of this repository that must not reach the npm of the consumer project. */
const environment = Object.fromEntries(
    Object.entries(process.env).filter(
        ([name]) =>
            !/^npm_(package|lifecycle)_|^npm_config_(local_prefix|global_prefix|prefix)$/.test(
                name,
            ),
    ),
);

/** Runs a check and records its failure, so that one run reports every defect. */
export async function check(name, callback) {
    const startedAt = performance.now();

    try {
        await callback();
        const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
        console.log(`  ok    ${name} (${seconds}s)`);
    } catch (error) {
        failures.push(name);
        console.error(`  FAIL  ${name}\n${indent(error.message)}`);
    }
}

/** Like `check`, for what the rest of the run depends on. */
export async function step(name, callback) {
    const before = failures.length;
    let result;
    await check(name, async () => {
        result = await callback();
    });

    if (failures.length > before) {
        throw new Error(
            `"${name}" failed, the checks that need it were skipped.`,
        );
    }

    return result;
}

export const failed = () => [...failures];

export function assertEmpty(problems, message) {
    assert.ok(problems.length === 0, `${message}\n${problems.join('\n')}`);
}

/** Runs a command to completion and returns its output, or throws with it. */
export function run(
    command,
    args,
    { cwd = root, env = {}, timeout = 5 * MINUTE } = {},
) {
    return new Promise((fulfil, reject) => {
        const child = spawn(command, args, {
            cwd,
            env: { ...environment, ...env },
            // Without a terminal, a prompt fails instead of waiting for an answer.
            stdio: ['ignore', 'pipe', 'pipe'],
            detached: true,
        });
        let stdout = '';
        let output = '';
        let timedOut = false;
        const timer = setTimeout(() => {
            timedOut = true;
            stop(child);
        }, timeout);

        servers.add(child);
        child.stdout.on('data', (chunk) => {
            stdout += chunk;
            output += chunk;
        });
        child.stderr.on('data', (chunk) => (output += chunk));
        child.on('error', reject);
        child.on('close', (code) => {
            clearTimeout(timer);
            servers.delete(child);

            if (code === 0) {
                fulfil(stdout);
            } else {
                const reason = timedOut
                    ? `timed out after ${timeout / 1000}s`
                    : `exited with code ${code}`;
                reject(
                    new Error(
                        `${command} ${args.join(' ')} ${reason}\n${output.trim().slice(-6000)}`,
                    ),
                );
            }
        });
    });
}

/** Starts a server on a free port and waits until `path` answers. */
export async function serve(
    command,
    args,
    { cwd = root, env = {}, path = '/' },
) {
    const port = await freePort();
    const origin = `http://127.0.0.1:${port}`;
    const child = spawn(command, args(port), {
        cwd,
        env: { ...environment, ...env, APP_URL: origin },
        stdio: ['ignore', 'pipe', 'pipe'],
        // Its own process group, so that stopping it also stops its workers.
        detached: true,
    });
    let log = '';
    let exited = false;

    servers.add(child);
    child.stdout.on('data', (chunk) => (log += chunk));
    child.stderr.on('data', (chunk) => (log += chunk));
    child.on('error', (error) => (log += error.message));
    child.on('close', () => (exited = true));

    for (const deadline = Date.now() + MINUTE / 2; Date.now() < deadline;) {
        const status = await fetch(origin + path).then(
            (response) => response.status,
            () => 0,
        );

        if (status === 200) {
            return { origin, log: () => log };
        }

        if (exited || status >= 500) {
            break;
        }

        await sleep(200);
    }

    throw new Error(`${command} did not serve ${path}\n${log.slice(-6000)}`);
}

export function stopAll() {
    servers.forEach(stop);
    servers.clear();
}

function stop(child) {
    try {
        process.kill(-child.pid, 'SIGTERM');
    } catch {
        // Already gone.
    }
}

function freePort() {
    return new Promise((fulfil, reject) => {
        const probe = createServer().once('error', reject);
        probe.listen(0, '127.0.0.1', () => {
            const { port } = probe.address();
            probe.close(() => fulfil(port));
        });
    });
}

export async function launchBrowser() {
    let playwright;

    try {
        // `require` also finds a global installation through NODE_PATH, `import` does not.
        playwright = createRequire(import.meta.url)('playwright');
    } catch {
        throw new Error(
            'Playwright is missing. Run:\n  npm ci --prefix tests/e2e\n  npm exec --prefix tests/e2e -- playwright install chromium',
        );
    }

    return playwright.chromium.launch();
}

/** Opens a page that records everything that goes wrong in it. */
export async function openPage(browser) {
    const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        colorScheme: 'light',
    });
    const problems = [];

    page.setDefaultTimeout(15_000);
    page.on('pageerror', (error) =>
        problems.push(`uncaught: ${error.message}`),
    );
    page.on('console', (message) => {
        if (message.type() === 'error') {
            problems.push(
                `console: ${message.text()} (${message.location().url})`,
            );
        }
    });
    page.on('response', (response) => {
        if (response.status() >= 400) {
            problems.push(`${response.status()}: ${response.url()}`);
        }
    });

    return { page, problems };
}

export async function screenshot(page, name) {
    await mkdir(artifacts, { recursive: true });
    await page.screenshot({ path: join(artifacts, `${name}.png`) });
}

function indent(text) {
    return text.replace(/^/gm, '        ');
}
