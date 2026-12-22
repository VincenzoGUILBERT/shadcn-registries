import { DatabaseIcon, FileCode2Icon, TerminalIcon } from 'lucide-react';

import { useHighlightedCode } from '@/registry/base/hooks/use-highlighted-code';
import { Badge } from '@/registry/base/ui/badge';
import {
    CodeBlock,
    CodeBlockActions,
    CodeBlockContent,
    CodeBlockCopyButton,
    CodeBlockFooter,
    CodeBlockHeader,
    CodeBlockLine,
    CodeBlockTitle,
} from '@/registry/base/ui/code-block';
import type { DemoExample } from '@/types/registry';

const samples = {
    tsx: {
        file: 'status-badge.tsx',
        code: `import { Badge } from "@/components/ui/badge"

interface StatusBadgeProps {
  status: "live" | "draft"
}

export function StatusBadge({ status }: StatusBadgeProps) {
  // Drafts stay quiet until they are published.
  const variant = status === "live" ? "default" : "outline"

  return <Badge variant={variant}>{status}</Badge>
}`,
    },
    python: {
        file: 'contrast.py',
        code: `def contrast(foreground: float, background: float) -> float:
    """Return the WCAG contrast ratio of two luminances."""
    lighter = max(foreground, background)
    darker = min(foreground, background)
    return round((lighter + 0.05) / (darker + 0.05), 2)


assert contrast(1, 0) == 21.0`,
    },
    bash: {
        file: 'install.sh',
        code: `# Add the namespace once, then install by name
npx shadcn@latest registry add @base=https://registry.example.com/r/base/{name}.json
npx shadcn@latest add @base/button @base/dialog`,
    },
    json: {
        file: 'components.json',
        code: `{
  "style": "base-vega",
  "rsc": false,
  "registries": {
    "@base": "https://registry.example.com/r/base/{name}.json"
  }
}`,
    },
    sql: {
        file: 'top-items.sql',
        code: `SELECT items.name, COUNT(*) AS installs
FROM installs
JOIN items ON items.id = installs.item_id
WHERE installs.created_at > NOW() - INTERVAL '30 days'
GROUP BY items.name
ORDER BY installs DESC
LIMIT 10;`,
    },
};

type Language = keyof typeof samples;

/** Highlighted lines of a sample; `marked` holds 1-based line numbers. */
function Lines({
    code,
    language,
    marked = [],
}: {
    code: string;
    language: string;
    marked?: number[];
}) {
    return useHighlightedCode(code, language).map((line, index) => (
        <CodeBlockLine
            key={index}
            variant={marked.includes(index + 1) ? 'highlighted' : 'default'}
        >
            {line}
        </CodeBlockLine>
    ));
}

export default function Demo(props: Record<string, unknown>) {
    const {
        variant,
        size,
        language = 'tsx',
        lineNumbers,
        wrap,
        header,
    } = props as {
        variant?: 'default' | 'destructive';
        size?: 'default' | 'sm';
        language?: Language;
        lineNumbers?: boolean;
        wrap?: boolean;
        header?: boolean;
    };
    const { file, code } = samples[language];
    const actions = (
        <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
    );

    return (
        <CodeBlock variant={variant} size={size} className="max-w-xl">
            {header ? (
                <CodeBlockHeader>
                    <CodeBlockTitle>
                        <FileCode2Icon />
                        {file}
                    </CodeBlockTitle>
                    {actions}
                </CodeBlockHeader>
            ) : (
                actions
            )}
            <CodeBlockContent lineNumbers={lineNumbers} wrap={wrap}>
                <Lines code={code} language={language} />
            </CodeBlockContent>
        </CodeBlock>
    );
}

const diff = [
    { variant: 'default', text: '"button-radius": {' },
    { variant: 'default', text: '    "type": "radius",' },
    { variant: 'removed', text: '    "value": "var(--radius-md)"' },
    { variant: 'added', text: '    "value": "var(--radius-control-sm)",' },
    { variant: 'added', text: '    "description": "Corners of the button."' },
    { variant: 'default', text: '}' },
] as const;

// token-lint-ignore no-raw-color -- Terminal output quoting a rejected value.
const lintOutput = `ui/chart.tsx:42  no-raw-color
  #ccc is a raw colour. Use a semantic colour utility, or declare a component token.`;

export const examples: DemoExample[] = [
    {
        name: 'languages',
        title: 'Languages',
        description:
            'Highlighted with useHighlightedCode, which loads each grammar on demand.',
        render: () => (
            <div className="grid w-full max-w-xl gap-4">
                <CodeBlock>
                    <CodeBlockHeader>
                        <CodeBlockTitle>
                            <FileCode2Icon />
                            {samples.python.file}
                        </CodeBlockTitle>
                        <CodeBlockActions>
                            <CodeBlockCopyButton value={samples.python.code} />
                        </CodeBlockActions>
                    </CodeBlockHeader>
                    <CodeBlockContent>
                        <Lines code={samples.python.code} language="python" />
                    </CodeBlockContent>
                </CodeBlock>
                <CodeBlock>
                    <CodeBlockHeader>
                        <CodeBlockTitle>
                            <DatabaseIcon />
                            {samples.sql.file}
                        </CodeBlockTitle>
                        <CodeBlockActions>
                            <CodeBlockCopyButton value={samples.sql.code} />
                        </CodeBlockActions>
                    </CodeBlockHeader>
                    <CodeBlockContent>
                        <Lines code={samples.sql.code} language="sql" />
                    </CodeBlockContent>
                </CodeBlock>
            </div>
        ),
    },
    {
        name: 'highlighted-lines',
        title: 'Highlighted lines',
        description: 'With line numbers starting where the excerpt starts.',
        render: () => (
            <CodeBlock size="sm" className="max-w-xl">
                <CodeBlockHeader>
                    <CodeBlockTitle>{samples.json.file}</CodeBlockTitle>
                    <CodeBlockActions>
                        <CodeBlockCopyButton value={samples.json.code} />
                    </CodeBlockActions>
                </CodeBlockHeader>
                <CodeBlockContent lineNumbers startLine={12}>
                    <Lines
                        code={samples.json.code}
                        language="json"
                        marked={[4, 5, 6]}
                    />
                </CodeBlockContent>
            </CodeBlock>
        ),
    },
    {
        name: 'diff',
        title: 'Diff',
        render: () => (
            <CodeBlock className="max-w-xl">
                <CodeBlockHeader>
                    <CodeBlockTitle>items/button.json</CodeBlockTitle>
                    <div className="ms-auto flex gap-1">
                        <Badge variant="secondary">+2</Badge>
                        <Badge variant="destructive">−1</Badge>
                    </div>
                </CodeBlockHeader>
                <CodeBlockContent>
                    {diff.map(({ variant, text }) => (
                        <CodeBlockLine key={text} variant={variant}>
                            {text}
                        </CodeBlockLine>
                    ))}
                </CodeBlockContent>
            </CodeBlock>
        ),
    },
    {
        name: 'floating-actions',
        title: 'Without header',
        description:
            'Actions placed directly in the block float over the code on hover and focus.',
        render: () => (
            <CodeBlock size="sm" className="max-w-xl">
                <CodeBlockActions>
                    <CodeBlockCopyButton value={samples.bash.code} />
                </CodeBlockActions>
                <CodeBlockContent wrap>
                    <Lines code={samples.bash.code} language="bash" />
                </CodeBlockContent>
            </CodeBlock>
        ),
    },
    {
        name: 'terminal',
        title: 'Command output',
        description: 'The destructive variant frames a failure.',
        render: () => (
            <div className="grid w-full max-w-xl gap-4">
                <CodeBlock variant="destructive" size="sm">
                    <CodeBlockHeader>
                        <CodeBlockTitle>
                            <TerminalIcon />
                            php artisan registry:lint
                        </CodeBlockTitle>
                    </CodeBlockHeader>
                    <CodeBlockContent>{lintOutput}</CodeBlockContent>
                    <CodeBlockFooter className="text-destructive">
                        1 error, 0 warnings
                    </CodeBlockFooter>
                </CodeBlock>
                <CodeBlock size="sm">
                    <CodeBlockHeader>
                        <CodeBlockTitle>
                            <TerminalIcon />
                            php artisan registry:lint
                        </CodeBlockTitle>
                    </CodeBlockHeader>
                    <CodeBlockContent>
                        {'63 items checked, no violation.'}
                    </CodeBlockContent>
                    <CodeBlockFooter className="text-xs">
                        Finished in 1.8s
                    </CodeBlockFooter>
                </CodeBlock>
            </div>
        ),
    },
];
