import type { Control, LintReport, Token } from '@/types/registry';

/**
 * Props emitted by app/Studio/StudioPresenter.php.
 */

export interface StudioSettings {
    /** False until ANTHROPIC_API_KEY is set. */
    isConfigured: boolean;
    defaultModel: string;
    /** Automatic rounds after a failed validation. */
    maxRepairs: number;
    models: { id: string; label: string; description: string }[];
}

export interface StudioRegistry {
    name: string;
    namespace: string;
    title: string;
    /** Added to item names that lack it. */
    prefix: string;
    categories: string[];
}

export type DraftStatus =
    | 'new'
    | 'generating'
    | 'ready'
    | 'failing'
    | 'stopped'
    | 'error';

export interface DraftSummary {
    id: string;
    registry: string;
    namespace: string;
    item: string;
    title: string;
    /** Label of the model. */
    model: string;
    status: DraftStatus;
    createdAt: string;
    updatedAt: string;
}

/** One line of the conversation. */
export type DraftEntry = { at: string } & (
    | { type: 'user' | 'assistant'; text: string }
    | { type: 'tool'; tool: string; text: string; isError: boolean }
    | { type: 'notice'; level: 'info' | 'warning' | 'error'; text: string }
    | {
          type: 'validation';
          /** 0 for the first answer, then the number of the repair. */
          round: number;
          passed: boolean;
          errorCount: number;
          warningCount: number;
          typeErrorCount: number;
      }
);

export interface TypeDiagnostic {
    /** Relative to the draft, e.g. `ui/stat.tsx`. */
    file: string;
    line: number;
    column: number;
    /** e.g. `TS2322` */
    code: string;
    message: string;
}

export interface ValidationReport {
    passed: boolean;
    lint: LintReport;
    typecheck: {
        /** Why the compiler could not run, null when it did. */
        problem: string | null;
        diagnostics: TypeDiagnostic[];
    };
}

export interface DraftDetail extends DraftSummary {
    /** Stands for the registry name in demo ids and imports: `_drafts/<id>`. */
    alias: string;
    /** First request, sent as soon as the page opens. */
    prompt: string;
    usage: {
        input: number;
        output: number;
        cacheRead: number;
        cacheWrite: number;
    };
    entries: DraftEntry[];
    /** `content` is null until the file is written. */
    files: { path: string; content: string | null }[];
    tokens: Token[];
    controls: Control[];
    /** Declares `tokens`, which are not part of the app stylesheet yet. */
    css: string;
    report: ValidationReport | null;
    /** The files have changed since `report`. */
    isReportStale: boolean;
}

/** Events of `POST /studio/drafts/{draft}/messages`. */
export type GenerationEvent =
    | { event: 'text'; data: { text: string } }
    | { event: 'activity'; data: { label: string | null } }
    | { event: 'draft'; data: { draft: DraftDetail } }
    | { event: 'done'; data: Record<string, never> };
