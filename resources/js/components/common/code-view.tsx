import { useHighlightedCode } from '@/registry/base/hooks/use-highlighted-code';
import {
    CodeBlock,
    CodeBlockActions,
    CodeBlockContent,
    CodeBlockCopyButton,
    CodeBlockLine,
} from '@/registry/base/ui/code-block';

interface CodeViewProps {
    code: string;
    language: string;
    lineNumbers?: boolean;
    /** Drops the frame and fills the parent, for code docked in a panel. */
    docked?: boolean;
}

export function languageOf(path: string): string {
    return path.split('.').at(-1) ?? 'text';
}

export function CodeView({
    code,
    language,
    lineNumbers = false,
    docked = false,
}: CodeViewProps) {
    const lines = useHighlightedCode(code, language);

    return (
        <CodeBlock
            size="sm"
            className={
                docked
                    ? 'h-full rounded-none border-0 bg-transparent dark:bg-transparent'
                    : undefined
            }
        >
            <CodeBlockActions>
                <CodeBlockCopyButton value={code} />
            </CodeBlockActions>
            <CodeBlockContent
                lineNumbers={lineNumbers}
                className={docked ? 'flex-1' : undefined}
            >
                {lines.map((line, index) => (
                    <CodeBlockLine key={index}>{line}</CodeBlockLine>
                ))}
            </CodeBlockContent>
        </CodeBlock>
    );
}
