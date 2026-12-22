# Authoring a component

How to write a component by hand, or to review one the AI Studio wrote. The rules on tokens are in [token-conventions.md](token-conventions.md): the studio puts that same file in front of Claude, so a change there reaches both.

## Start from the scaffold

```bash
php artisan registry:item glass panel --category=layout
```

It writes three files, already valid. Good models to read in `resources/js/registry/base`: `button`, `card`, `dialog`, `input` and `badge`.

| File                | Holds                                               | Shipped     |
| ------------------- | --------------------------------------------------- | ----------- |
| `ui/<item>.tsx`     | the component                                       | yes         |
| `items/<item>.json` | title, category, tier 3 tokens, playground controls | tokens only |
| `demos/<item>.tsx`  | playground and examples                             | no          |

`composer dev` compiles the tokens each time a JSON file is saved and reloads the preview.

## The source

- shadcn formatting: double quotes, no semicolons, two spaces. The formatter leaves `ui/` alone.
- Function components typed with `React.ComponentProps<…>`, `className` merged last with `cn()`, the other props spread on the root, named exports at the end.
- `data-slot="<item>"` on the root and `data-slot="<item>-<part>"` on the parts. Variants with `cva`.
- Interactive widgets come from Base UI, or from a component built on it. They compose with `render`; there is no `asChild`.
- Import registry files as `@/registry/<registry>/ui/<name>`, or `hooks`, `lib`. Any other path would break once installed, and the linter rejects it.

npm packages, registry items and shared files are derived from the imports. Add `dependencies` or `registryDependencies` to the item JSON only for something the source does not import.

### Coming from stock shadcn

| Stock                                                                     | Write                                                                          |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `focus-visible:ring-3 focus-visible:ring-ring/50`                         | `focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring` |
| `aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40`  | `aria-invalid:ring-destructive-ring`                                           |
| `aria-invalid:border-destructive dark:aria-invalid:border-destructive/50` | `aria-invalid:border-destructive-border`                                       |
| `disabled:opacity-50`                                                     | `disabled:opacity-(--disabled-opacity)`                                        |
| `ring-1 ring-foreground/10`                                               | `ring-1 ring-surface-border`                                                   |
| `bg-transparent dark:bg-input/30`                                         | `bg-control`                                                                   |
| `bg-destructive/10 dark:bg-destructive/20`                                | `bg-destructive-subtle`                                                        |
| `bg-black/10` on a scrim                                                  | a tier 3 token defaulting to `var(--overlay)`                                  |
| `rounded-full` on a track or a thumb                                      | `rounded-(--radius-pill)`                                                      |
| `duration-100`, `150`, `200`, `300`                                       | `duration-(--duration-fast)`, `moderate`, `normal`, `slow`                     |
| `ease-in-out`                                                             | `ease-(--ease-standard)`                                                       |
| `z-50`                                                                    | the token of the layer: `z-(--z-modal)`, `z-(--z-dropdown)`…                   |
| `min-w-[96px]`, `p-[3px]`                                                 | `min-w-24`, `p-0.75`                                                           |
| `text-[0.8rem]`                                                           | `text-(length:--font-size-caption)`                                            |

When a `dark:` class only changes a value, put both values in one token and delete the class.

## The metadata

```json
{
    "name": "input",
    "type": "registry:ui",
    "title": "Input",
    "description": "Single-line text field with focus, invalid, disabled and file states.",
    "category": "forms",
    "tokens": {
        "input-radius": {
            "type": "radius",
            "value": "var(--radius-md)",
            "description": "Corners of the field."
        }
    },
    "controls": [{ "prop": "disabled", "type": "boolean", "default": false }]
}
```

- `description`: one sentence saying what the item is for.
- `tokens`: each has a `type`, a value and a `description` saying what it paints. Use `{}` when there is none.
- `controls`: 2 to 6 props worth playing with, variant and size first. `type` is `select` (with `options`), `boolean`, `text` or `number` (`min`, `max` and `step` optional), and each has a `default`. A control may exist for the demo only.

## The demo

```tsx
export default function Demo(props: Record<string, unknown>) { … }   // playground
export const examples: DemoExample[] = [{ name, title, description, render: () => … }];
```

- The playground shows one realistic instance and honours every control. Give it a sensible width, the preview centres it. When a control only applies on mount, use it as `key`.
- 3 to 7 examples: variants, sizes, states, then one or two compositions with other components.
- `render` must not call hooks: put state in a component declared above `examples`.
- Plausible copy in sentence case. No network assets.
- Overlays start closed and open from a real trigger. Every example is mounted on the same page, so `defaultOpen` would open them all.
- Each preview is a document of its own, as wide as the canvas: responsive classes, `position: fixed` and portals behave as in a page.

## Hooks and lib files

A hook or a helper imported by a component is shipped with it. When it is useful on its own, or shared by several components, give it an item: `items/use-mobile.json` with `"type": "registry:hook"` (`hooks/use-mobile.ts`), or `"registry:lib"` for `lib/`. Components then depend on that item instead of carrying a copy. The demo is optional.

In a registry with a prefix, hooks take it after `use`: `use-glass-tilt`.

## Check it

```bash
php artisan registry:lint glass      # tokens
php artisan registry:validate glass  # served JSON against the shadcn schemas
npm run check && npm run types:check
```

Then look at the preview: light and dark, each preset (`mono` is square and has strong borders, `ocean` is tight), keyboard focus, disabled and invalid states, the narrow canvas.
