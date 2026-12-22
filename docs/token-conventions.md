# Tokens

Three tiers:

- Tier 1, primitive: raw values. Never reference them, neither from components nor from component tokens.
- Tier 2, semantic: intent. Components may use them directly.
- Tier 3, component: declared in the item JSON, named `<item>-…`, referencing tier 2 or other tier 3 tokens only.

## Using them in classes

- Colours, radii, shadows, fonts and easings of tier 2 have Tailwind utilities: `bg-primary`, `text-muted-foreground`, `rounded-md`, `shadow-sm`, `font-heading`. Opacity modifiers are fine: `bg-muted/50`.
- The exceptions, every other tier 2 token and every tier 3 token use the variable shorthand: `rounded-(--radius-pill)`, `rounded-(--<item>-radius)`, `bg-(--<item>-background)`, `duration-(--duration-fast)`, `z-(--z-popover)`, `opacity-(--disabled-opacity)`.
- `text-(--x)`, `border-(--x)` and `ring-(--x)` mean a colour. For a size write `text-(length:--x)`, `border-(length:--x)`, `ring-(length:--x)`; for a font `font-(family-name:--x)`.
- The Tailwind scale is allowed for layout and type: `p-4`, `gap-2`, `h-9`, `size-4`, `text-sm`, `font-medium`, `max-w-sm`. It accepts quarter steps (1px = `0.25`): `p-0.75`, `h-4.5`, `-top-1.25`.

## Rejected by the linter

- Raw colours: hex, `rgb()`, `oklch()`, palette classes (`bg-blue-500`), `bg-white`, `text-black`.
- Arbitrary values holding a literal: `p-[13px]`, `text-[0.8rem]`, `shadow-[0_0_4px_#000]`. Allowed inside brackets: `var(--token)`, `calc()`/`min()`/`max()`/`clamp()` over tokens, unitless numbers, percentages, viewport units, CSS keywords. Arbitrary selectors (`[&_svg]:size-4`, `data-[state=open]:…`, `has-[>svg]:…`) are always allowed.
- `duration-200`, `z-50`, `ease-[cubic-bezier(…)]`. `duration-0` and `ease-linear` are fine.
- `style={{ … }}` with a literal colour or length. Values computed at runtime, or assigned to a CSS variable the classes read, are fine.
- `var(--x)` that is neither a declared token, nor set in the same file, nor set at runtime by Base UI (`--anchor-width`, `--available-height`, `--transform-origin`, `--accordion-panel-height`…).

A demo may display text that looks like a design value, a code sample for example. Say so on the line above that string, with the rule and a reason:

```tsx
// token-lint-ignore no-raw-color -- CSS shown to the reader
```

It covers the next string, at most two lines below. It works in demos only, never on class names nor on attributes that paint, and for the rules `no-raw-color`, `no-arbitrary-literal`, `no-hardcoded-easing`, `no-hardcoded-duration` and `no-hardcoded-z-index`. An annotation that waives nothing is an error itself.

## Which token for what

| Purpose                                         | Write                                                                                                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focus                                           | `outline-none focus-visible:border-ring focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring`                                           |
| Invalid                                         | `aria-invalid:border-destructive-border aria-invalid:ring-(length:--focus-ring-width) aria-invalid:ring-destructive-ring`                                       |
| Disabled                                        | `disabled:pointer-events-none disabled:opacity-(--disabled-opacity)` on native elements, `data-disabled:` on Base UI parts, which may lack the native attribute |
| Hover of a filled action                        | `bg-primary hover:bg-primary-hover`; same for `secondary`                                                                                                       |
| Hover of a quiet surface                        | `hover:bg-muted`; fainter `bg-muted-subtle` for cards, rows and footers, stronger `bg-muted-hover`                                                              |
| Highlighted menu item                           | `bg-accent text-accent-foreground`                                                                                                                              |
| Hairline around a floating surface              | `ring-1 ring-surface-border`                                                                                                                                    |
| Fill of a form control                          | `border-input bg-control hover:bg-control-hover`                                                                                                                |
| Search field sunk into a popup                  | `border-control-inset bg-control-inset`                                                                                                                         |
| Switch or track that is off, and its thumb      | `bg-control-track`, `bg-control-thumb`                                                                                                                          |
| Status tint                                     | `bg-success-subtle text-success`; same for `destructive`, `warning`, `info`                                                                                     |
| Scrim                                           | tier 3 tokens defaulting to `var(--overlay)` and `var(--overlay-blur)`                                                                                          |
| Tracks, thumbs, handles, floating round buttons | `rounded-(--radius-pill)`, which square presets override                                                                                                        |
| Circles such as avatars and dots                | `rounded-full`, or `var(--radius-full)` in a token: no preset overrides it                                                                                      |
| Checkbox                                        | `rounded-(--radius-indicator)`                                                                                                                                  |
| Small controls (24px, 32px)                     | `rounded-(--radius-control-xs)`, `rounded-(--radius-control-sm)`                                                                                                |
| Control inside a control                        | `rounded-(--radius-inner)`                                                                                                                                      |
| Code                                            | the `syntax-*` tokens colour highlighted code, through `useHighlightedCode`. Not for general use                                                                |
| Easing                                          | `ease-(--ease-standard)`, always the `(--…)` form: `cn()` cannot merge the custom names                                                                         |
| Duration                                        | small popups and hover `duration-(--duration-fast)`, expanding parts `duration-(--duration-normal)`, large surfaces a tier 3 token                              |
| Dialogs, sheets                                 | `z-(--z-modal)`, scrim `z-(--z-overlay)`                                                                                                                        |
| Menus, selects                                  | `z-(--z-dropdown)`; popovers `z-(--z-popover)`, tooltips `z-(--z-tooltip)`, toasts `z-(--z-toast)`                                                              |
| Lift inside a component                         | `z-(--z-raised)`, sticky headers `z-(--z-sticky)`                                                                                                               |
| Tiny text                                       | `text-(length:--font-size-2xs)`, `text-(length:--font-size-caption)`                                                                                            |
| One border width in a calculation               | `calc(100%-var(--border-width))`                                                                                                                                |

Dropdowns, overlays, modals and popovers share one level on purpose: portals stack in opening order, so the last one opened wins.

Avoid `dark:` classes. When light and dark differ, put both values in one token. Respect `motion-reduce:` for anything that moves by itself.

## Which tier 3 tokens to declare

Declare one when a theme author would plausibly want this component to differ from the others: the radius of anything with its own box, the shadow of anything raised, fill/label/border per variant, the fill of a checked or active part, the look of a popup, the duration of a large moving surface, a dimension that no scale utility expresses.

Do not declare one for paddings, gaps, heights and type sizes of the scale, icon sizes, focus ring, invalid or disabled state, z-index. Typical count: 2 to 9.

- Name: `<item>-[<part|variant>-]<property>[-<state>]`. Properties: `background` `foreground` `border` `ring` `radius` `shadow` `padding` `gap` `width` `height` `size` `duration` `blur`. States: `hover` `active` `checked` `selected` `open` `disabled`.
- Value: either `value`, or both `light` and `dark`. `var(--x)`, `calc(var(--spacing) * 6)`, `color-mix(in oklab, var(--primary) 80%, transparent)`. No shadow is `var(--shadow-none)`.
- Mix the border of a checked, selected or invalid state with the resting one, `color-mix(in oklab, var(--primary) 40%, var(--border))`, so that it never looks fainter than at rest.
- Every declared token must be used by the component. Its name must not be that of a semantic token (`card-foreground`, `sidebar-border`…) nor of a variable set at runtime (`toast-height`, `drawer-height`…).
- A component built on another one does not declare tokens for the inner one.
