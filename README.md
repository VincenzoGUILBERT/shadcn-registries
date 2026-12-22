# Registry Forge

Author, browse and serve several shadcn registries from one repository.

- Components, tokens and presets are files under `resources/js/registry`. There is no database behind them.
- Every design value goes through a token, and a linter fails the build when one does not.
- Each registry is served as a shadcn namespace, so other projects install from it with `npx shadcn add @base/button`.
- The interface shows every component live with its props, its source, its tokens and its install command.

The repository ships one registry, `@base`: the 63 shadcn components (Base UI flavour), two hooks and a helper, and the tokens that other registries extend.

Built with Laravel 13, Inertia 3, React 19 and Tailwind CSS 4.

## Requirements

- PHP 8.4 and Composer 2
- Node.js 22.18 or later, and npm

## Setup

```bash
composer setup   # dependencies, .env, application key, first build
composer dev     # application, Vite, queue and logs in one terminal
```

Open <http://localhost:8000>.

## Concepts

### Registry layout

```
resources/js/registry/base/
  manifest.json            name, namespace, registries it extends, prefix, categories, stylesheet rules
  tokens/primitive.json    tier 1
  tokens/semantic.json     tier 2
  themes/ocean.json        a preset
  ui/button.tsx            component source
  items/button.json        title, category, tier 3 tokens, playground controls
  demos/button.tsx         playground and examples, never shipped
  hooks/, lib/             hooks and helpers, items of their own when items/ describes them
```

The JSON served to the shadcn CLI is derived from these files. npm packages, registry dependencies, hooks and lib files come from the imports of the component, so there is nothing to keep in sync. A hook or helper described in `items/`, with the type `registry:hook` or `registry:lib`, can be installed alone, and the components that import it depend on it. Import other registry files as `@/registry/<registry>/ui/<name>` (or `hooks`, `lib`): the CLI rewrites these paths to the aliases of the project it installs into.

A registry that extends another one can use its tokens and components. Its own items carry a prefix (`glass-button`, `use-glass-tilt` for a hook), so both can be installed side by side.

The stylesheets and fonts a registry relies on are declared once, in the `css` key of its manifest. A preset that brings a font has the same key. These rules are compiled into the application and served with the tokens, and the packages they import become npm dependencies:

```json
"css": {
    "@import \"tw-animate-css\"": {},
    "@import \"@fontsource-variable/inter\"": {},
    "@layer base": { "body": { "@apply bg-background text-foreground": {} } }
}
```

### Three token tiers

| Tier         | File                    | Role                                  | May refer to   |
| ------------ | ----------------------- | ------------------------------------- | -------------- |
| 1. Primitive | `tokens/primitive.json` | Raw scales. The only place for values | nothing        |
| 2. Semantic  | `tokens/semantic.json`  | Intent, with light and dark values    | tier 1, tier 2 |
| 3. Component | `items/<item>.json`     | One decision of one component         | tier 2, tier 3 |

The background of the default button goes through all three:

```jsonc
// tokens/primitive.json
"neutral-900": { "type": "color", "value": "oklch(0.205 0 0)" }

// tokens/semantic.json
"primary": { "type": "color", "light": "var(--neutral-900)", "dark": "var(--neutral-200)" }

// items/button.json
"button-default-background": { "type": "color", "value": "var(--primary)" }
```

```tsx
// ui/button.tsx
default: "bg-(--button-default-background) text-(--button-default-foreground) …",
```

Components read tiers 2 and 3, never tier 1. A token has either one `value`, or a `light` and a `dark` one. Component tokens are named after their item: `button-*`, `dialog-*`.

Semantic colours are also Tailwind utilities (`bg-primary`, `text-muted-foreground`). Other tokens become a theme variable with `"theme": true`, or are used as `duration-(--duration-fast)`. The semantic names are those of shadcn, so existing shadcn themes keep working.

### Presets

A preset, such as `themes/ocean.json`, overrides existing tier 1 and 2 tokens. It changes the whole registry without touching a component. `base` has four: forest, mono, ocean and sunset. Switch between them, and between light and dark, from the top bar.

### No hard-coded values

`php artisan registry:lint` checks the registries and the interface of the tool itself. Errors make it exit with code 1, warnings do not.

| Rejected             | Write instead                                  | Rule                     |
| -------------------- | ---------------------------------------------- | ------------------------ |
| `bg-white`           | `bg-background`                                | `no-raw-color`           |
| `p-[13px]`           | `p-3.25`, or `p-(--card-padding)` with a token | `no-arbitrary-literal`   |
| `duration-200`       | `duration-(--duration-normal)`                 | `no-hardcoded-duration`  |
| `z-50`               | `z-(--z-popover)`                              | `no-hardcoded-z-index`   |
| `bg-(--neutral-100)` | `bg-muted`                                     | `no-primitive-reference` |

It also reports easing curves, literals in `style`, unknown tokens, imports that would break once installed, tokens that refer to a missing or wrong tier, wrong prefixes and unused component tokens.

The Tailwind scale stays allowed: `p-4`, `text-sm`, `rounded-md`, `bg-primary/80`.

A demo may display text that looks like a design value, a code sample for example. Say so on the line before the string, with the rule and a reason:

```tsx
// token-lint-ignore no-raw-color -- CSS shown to the reader
```

It works in demos only, never on class names. `/lint` and the command list what was ignored, with the reasons, and an annotation that no longer ignores anything is an error.

[docs/token-conventions.md](docs/token-conventions.md) says which token to use for what, and [docs/authoring-components.md](docs/authoring-components.md) covers the rest of a component.

## Daily use

### Browse

The sidebar lists every registry by category, and `Ctrl K` or `⌘K` jumps to any page. An item page has the live preview, controls for its props, its examples, source, tokens and install command. The preview is a document of its own, as wide as the canvas: breakpoints, dialogs and keyboard shortcuts behave as in a real page. `/lint` shows the linter report.

### Edit tokens

Open **Tokens** under a registry and pick a token. Edits apply to the page immediately and wait in the **Changes** tab. Saving writes them to the JSON files, ready to be reviewed and committed.

### Create a registry

```bash
php artisan registry:make glass --extends=base
```

This writes `resources/js/registry/glass` with a manifest and empty token files. `base` is the default for `--extends`, and the prefix defaults to `glass-`. Use `--prefix=` to choose another one.

### Create a component

```bash
php artisan registry:item glass button --category=actions
```

This writes the source, metadata and demo of `glass-button`: the prefix is added when missing. The result already passes the linter. Existing files are never overwritten.

Both are also available as forms on the AI Studio page.

### Generate a component with Claude

The AI Studio needs an API key in `.env`:

```dotenv
ANTHROPIC_API_KEY=
STUDIO_MODEL=claude-opus-5-6   # optional: claude-sonnet-5-6, claude-haiku-5-5
```

1. Describe the component, then pick its name, registry and model.
2. Claude writes the source, tokens and demo as a draft. Drafts live in `resources/js/registry/_drafts`, which Git ignores.
3. The draft goes through the linter and the type checker. Problems are sent back to Claude, up to three times by default (`STUDIO_MAX_REPAIRS`).
4. Check the preview, and ask for changes in the chat.
5. **Promote** checks the draft again and moves it into the registry. It is refused while errors remain, or if the name is taken.

Claude reads the token conventions of `docs/`, the tokens and the components of the target registry as they are at that moment. Requests are billed to your key. `config/studio.php` holds the limits per message.

## Use a registry in another project

The project needs Tailwind CSS 4 and a `components.json`, which `npx shadcn@latest init --base base --preset vega` creates. Declare the namespace in it:

```json
{
    "registries": {
        "@base": "https://registry.example.com/r/base/{name}.json"
    }
}
```

```bash
npx shadcn@latest add @base/button @base/dialog
```

This copies the components and the ones they need, installs their npm packages, and adds the tokens to the stylesheet of the project, along with the animation, variant and font stylesheets they need. Add `--yes` to skip the prompts. In development, use `http://localhost:8000/r/base/{name}.json`.

A registry that extends `@base` needs both namespaces in `components.json`. The **Install** tab of each item shows them.

**Existing theme.** The CLI does not replace variables that the stylesheet already declares, such as the `--primary` written by `init`. Components then follow the theme of the project. To take the values of the registry instead, install its tokens explicitly:

```bash
npx shadcn@latest add @base/tokens
```

**Presets.** They replace the current values. Installing `@base/tokens` again goes back to the default look.

```bash
npx shadcn@latest add @base/theme-ocean
```

**Fonts and imports.** Font packages are installed and imported with the tokens, or with the preset that needs them. The CLI skips an `@import` that is already there only if it is written with double quotes, as `init` does. With single quotes the stylesheet is imported twice, which does no harm.

## Deploy

Outside `APP_ENV=local` the application is read-only: the catalogue and `/r` are public, while the studio, scaffolding and token saving return 404.

```bash
composer install --no-dev --optimize-autoloader
npm ci
npm run build          # runs artisan, so PHP is required
php artisan optimize
```

Set `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` and `APP_URL`, which appears in the install commands. There is no database: sessions and cache live in `storage`, which must be writable. Keep `resources/js/registry` on the server, it is read at runtime. Responses of `/r` are cached for `REGISTRY_MAX_AGE` seconds, 300 by default.

To host only the registry, export it and upload `public/r` to any static host:

```bash
php artisan registry:build
```

Delete `public/r` afterwards if the application serves the same directory: the exported files would hide later changes.

## Commands

| Command                                                     | Effect                                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `composer dev`                                              | Start everything for development                                                     |
| `php artisan registry:make {name} {--extends=} {--prefix=}` | Create a registry                                                                    |
| `php artisan registry:item {registry} {name} {--category=}` | Create a component                                                                   |
| `php artisan registry:lint {registry?} {--app} {--json}`    | Check that every design value comes from a token                                     |
| `php artisan registry:validate {registry?}`                 | Check the served JSON against the shadcn schemas                                     |
| `php artisan registry:css`                                  | Compile the tokens into `resources/css/registry.generated.css`. Vite does it for you |
| `php artisan registry:build {registry?}`                    | Export `/r` to `public/r`                                                            |
| `npm run check`, `npm run check:fix`                        | Check or fix the format and lint of the frontend                                     |
| `npm run types:check`                                       | Type check the frontend                                                              |
| `composer test`                                             | Code style, static analysis and tests of the backend                                 |
| `npm run test:e2e`                                          | End-to-end tests                                                                     |

## Tests

`npm run test:e2e` opens the pages of the application in a browser. It then creates a blank project in a temporary directory, installs components of `@base` and of a small registry that extends it with the real shadcn CLI, and checks the result: files, imports, dependencies, tokens, types, build, and rendering in light and dark mode. It takes about a minute and needs access to the npm registry. Install its browser once:

```bash
cd tests/e2e
npm ci
npx playwright install chromium
```

Screenshots are written to `tests/e2e/artifacts`. `npm run test:e2e -- --keep` leaves the project on disk.

On GitHub, `.github/workflows/ci.yml` runs four jobs for each push and pull request: PHP, frontend, registry (token linter and schemas) and end to end.
