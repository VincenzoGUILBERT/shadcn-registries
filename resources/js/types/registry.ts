import type { ReactNode } from 'react';

/**
 * Shared contract between the Laravel backend (app/Registry) and the React UI.
 * The backend emits exactly these shapes as Inertia props.
 */

export type TokenTier = 'primitive' | 'semantic' | 'component';

export type TokenType =
    | 'color'
    | 'dimension'
    | 'radius'
    | 'shadow'
    | 'duration'
    | 'easing'
    | 'z-index'
    | 'font-family'
    | 'font-weight'
    | 'font-size'
    | 'line-height'
    | 'opacity'
    | 'blur'
    | 'number'
    | 'other';

export interface Token {
    /** CSS custom property name without the leading `--`. */
    name: string;
    /** Registry that declares the token. */
    registry: string;
    tier: TokenTier;
    type: TokenType;
    description: string | null;
    group: string | null;
    /** Mode-independent value. Mutually exclusive with light/dark. */
    value: string | null;
    light: string | null;
    dark: string | null;
    /** Owning item for tier 3 tokens, null otherwise. */
    item: string | null;
    /** Tailwind theme variable this token is exposed as (e.g. `--color-primary`), if any. */
    theme: string | null;
    /** Names of the tokens referenced through `var(--x)` in any of the values. */
    references: string[];
    /** Names of tokens that reference this one. */
    referencedBy: string[];
    /** Items (as `registry/item`) whose sources use this token. */
    usedBy: string[];
}

export interface TokenChange {
    name: string;
    /**
     * Provide `value`, or both `light` and `dark`. The shape may differ from the
     * current one, which converts the token; primitives only accept `value`.
     */
    value?: string;
    light?: string;
    dark?: string;
}

export interface Preset {
    name: string;
    /** Registry that ships it: the current one, or one it extends. */
    registry: string;
    title: string;
    description: string | null;
    /** Overrides keyed by token name. */
    tokens: Record<string, { value?: string; light?: string; dark?: string }>;
}

export type LintSeverity = 'error' | 'warning';

export interface LintSummary {
    /** True when there is no `error` severity violation. */
    passed: boolean;
    errorCount: number;
    warningCount: number;
    /** Violations waived by a `token-lint-ignore` annotation. */
    ignoredCount: number;
}

export interface LintViolation {
    /** Stable rule id, e.g. `no-raw-color`, `no-arbitrary-literal`, `unknown-token`. */
    rule: string;
    severity: LintSeverity | 'ignored';
    /** Path relative to the repository root. */
    file: string;
    line: number;
    column: number;
    /** Offending source excerpt. */
    snippet: string;
    message: string;
    suggestion: string | null;
    /** Given by the annotation, when `severity` is `ignored`. */
    reason?: string;
}

export interface LintReport extends LintSummary {
    /** Errors and warnings. */
    violations: LintViolation[];
    ignored: LintViolation[];
}

export interface RegistryLintReport extends LintReport {
    registry: string;
    /** Per item results, keyed by item name. */
    items: Record<string, LintReport>;
}

export interface RegistryNamespace {
    /** e.g. `@base` */
    namespace: string;
    /** URL template to paste in components.json, e.g. `https://host/r/base/{name}.json` */
    urlTemplate: string;
}

export interface RegistrySummary extends RegistryNamespace {
    name: string;
    title: string;
    description: string;
    extends: string[];
    prefix: string;
    categories: string[];
    itemCount: number;
    tokenCounts: Record<TokenTier, number>;
    /** Inherited ones included. */
    presets: Preset[];
    lint: LintSummary;
    /** Registries it extends: a project needs their namespaces too. */
    requires: RegistryNamespace[];
}

export type RegistryItemType =
    | 'registry:ui'
    | 'registry:component'
    | 'registry:block'
    | 'registry:hook'
    | 'registry:lib';

export interface ItemSummary {
    name: string;
    registry: string;
    type: RegistryItemType;
    title: string;
    description: string;
    category: string;
    tokenCount: number;
    hasDemo: boolean;
    lint: LintSummary;
}

export interface ItemFile {
    /** Path relative to the registry directory, e.g. `ui/button.tsx`. */
    path: string;
    type: string;
    content: string;
}

export type Control =
    | {
          prop: string;
          label?: string;
          type: 'select';
          options: string[];
          default: string;
      }
    | { prop: string; label?: string; type: 'boolean'; default: boolean }
    | { prop: string; label?: string; type: 'text'; default: string }
    | {
          prop: string;
          label?: string;
          type: 'number';
          default: number;
          min?: number;
          max?: number;
          step?: number;
      };

export interface ItemDetail extends ItemSummary {
    files: ItemFile[];
    /** Source of the demo module, null when the item has no demo. */
    demoSource: string | null;
    /** npm dependencies (derived + extras). */
    dependencies: string[];
    /** Registry dependencies, namespaced (e.g. `@base/tokens`, `@base/button`). */
    registryDependencies: string[];
    /** Tier 3 tokens owned by the item. */
    tokens: Token[];
    /** Tier 1/2 tokens the item relies on, following references down to the primitives. */
    usedTokens: Token[];
    controls: Control[];
    lintReport: LintReport;
    /** e.g. `npx shadcn@latest add @base/button` */
    installCommand: string;
    /** Absolute URL of the item JSON. */
    jsonUrl: string;
    /** Neighbours inside the registry, for prev/next navigation. */
    previous: { name: string; title: string } | null;
    next: { name: string; title: string } | null;
}

export interface NavRegistry {
    name: string;
    namespace: string;
    title: string;
    /** In manifest order. */
    categories: string[];
    presets: { name: string; title: string }[];
    itemCount: number;
    lintPassed: boolean;
    items: {
        name: string;
        title: string;
        category: string;
        lintPassed: boolean;
    }[];
}

export interface AppShared {
    name: string;
    /** True only in the local environment: enables token saving, scaffolding and the AI studio. */
    canWrite: boolean;
    baseUrl: string;
}

/** Entry of the `examples` export of a demo module. */
export interface DemoExample {
    name: string;
    title: string;
    description?: string;
    render: () => ReactNode;
}

/** Shape of a module in `registry/<registry>/demos/<item>.tsx`. */
export interface DemoModule {
    default: (props: Record<string, unknown>) => ReactNode;
    examples?: DemoExample[];
}
