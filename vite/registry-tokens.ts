import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import type { Plugin } from 'vite-plus';

const run = promisify(execFile);
const DEBOUNCE_MS = 50;

/**
 * Compiles the registry tokens to resources/css/registry.generated.css when the
 * build starts, and again whenever a registry JSON file changes in development.
 */
export function registryTokens(): Plugin {
    let root = process.cwd();
    let isServing = false;

    const compile = () =>
        run('php', ['artisan', 'registry:css'], { cwd: root });

    return {
        name: 'registry-tokens',
        enforce: 'pre',
        configResolved(config) {
            root = config.root;
            isServing = config.command === 'serve';
        },
        async buildStart() {
            try {
                await compile();
            } catch (error) {
                const message = `php artisan registry:css failed: ${String(error)}`;

                if (isServing) {
                    this.warn(message);
                } else {
                    this.error(message);
                }
            }
        },
        configureServer(server) {
            const directory = resolve(root, 'resources/js/registry');
            let timer: NodeJS.Timeout | undefined;

            server.watcher.on('all', (_event, file) => {
                if (!file.startsWith(directory) || !file.endsWith('.json')) {
                    return;
                }

                clearTimeout(timer);
                timer = setTimeout(() => {
                    compile().catch((error: unknown) => {
                        server.config.logger.error(
                            `php artisan registry:css failed: ${String(error)}`,
                        );
                    });
                }, DEBOUNCE_MS);
            });
        },
    };
}
