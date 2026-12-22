import { useEffect, useState } from 'react';

import { useHighlightedCode } from '@/registry/base/hooks/use-highlighted-code';
import {
    CodeBlock,
    CodeBlockContent,
    CodeBlockLine,
} from '@/registry/base/ui/code-block';
import type { DemoExample } from '@/types/registry';

const samples = {
    tsx: `const lines = useHighlightedCode(code, "tsx")

return (
  <CodeBlockContent>
    {lines.map((line, index) => (
      <CodeBlockLine key={index}>{line}</CodeBlockLine>
    ))}
  </CodeBlockContent>
)`,
    css: `/* Every colour is a token of the registry. */
.token-string {
  color: var(--syntax-token-string);
}`,
    json: `{
  "syntax-token-string": {
    "type": "color",
    "value": "var(--success)"
  }
}`,
    bash: `# Brings the highlighter and the tokens along
npx shadcn@latest add @base/use-highlighted-code`,
};

/** Characters added on each tick of a streamed sample. */
const CHUNK = 3;
const TICK = 40;

function Highlighted({ code, language }: { code: string; language: string }) {
    const lines = useHighlightedCode(code, language);

    return (
        <CodeBlock size="sm" className="max-w-xl">
            <CodeBlockContent>
                {lines.map((line, index) => (
                    <CodeBlockLine key={index}>{line}</CodeBlockLine>
                ))}
            </CodeBlockContent>
        </CodeBlock>
    );
}

function Streamed({ code, language }: { code: string; language: string }) {
    const [length, setLength] = useState(0);
    const isDone = length >= code.length;

    useEffect(() => {
        if (isDone) {
            return;
        }

        const timer = setInterval(
            () => setLength((current) => current + CHUNK),
            TICK,
        );

        return () => clearInterval(timer);
    }, [isDone]);

    return <Highlighted code={code.slice(0, length)} language={language} />;
}

export default function Demo(props: Record<string, unknown>) {
    const { language = 'tsx', streaming } = props as {
        language?: keyof typeof samples;
        streaming?: boolean;
    };
    const Sample = streaming ? Streamed : Highlighted;

    return (
        <Sample key={language} code={samples[language]} language={language} />
    );
}

export const examples: DemoExample[] = [
    {
        name: 'aliases',
        title: 'Short names',
        description: '`sh`, `ts`, `yml` and the like are understood.',
        render: () => <Highlighted code={samples.bash} language="sh" />,
    },
    {
        name: 'unknown-language',
        title: 'Unknown language',
        description:
            'Left as plain text. Add languages in the highlighter file.',
        render: () => (
            <Highlighted
                code={'IDENTIFICATION DIVISION.\nPROGRAM-ID. INVOICE.'}
                language="cobol"
            />
        ),
    },
];
