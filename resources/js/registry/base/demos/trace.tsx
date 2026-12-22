import {
    BotIcon,
    BrainIcon,
    CheckIcon,
    CircleDashedIcon,
    FileCode2Icon,
    FilePenLineIcon,
    GlobeIcon,
    SearchIcon,
    TerminalIcon,
    TriangleAlertIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { Bubble, BubbleContent } from '@/registry/base/ui/bubble';
import {
    CodeBlock,
    CodeBlockContent,
    CodeBlockLine,
} from '@/registry/base/ui/code-block';
import { Message, MessageContent } from '@/registry/base/ui/message';
import { Spinner } from '@/registry/base/ui/spinner';
import {
    Trace,
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceDescription,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from '@/registry/base/ui/trace';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    status?: 'done' | 'running' | 'error' | 'pending';
    title?: string;
    description?: string;
    icon?: boolean;
    collapsible?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { status, title, description, icon, collapsible } =
        props as PlaygroundProps;
    const line = (
        <TraceLine status={status === 'done' ? undefined : status}>
            {icon && (
                <TraceIcon>
                    {status === 'running' ? <Spinner /> : <FileCode2Icon />}
                </TraceIcon>
            )}
            <TraceTitle>{title}</TraceTitle>
            <TraceDescription>{description}</TraceDescription>
        </TraceLine>
    );

    return (
        <Trace className="max-w-md">
            {collapsible ? (
                <TraceCollapsible>
                    <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
                    <TraceCollapsibleContent className="text-sm">
                        Found the @base and @glass namespaces, and the aliases
                        used to rewrite imports.
                    </TraceCollapsibleContent>
                </TraceCollapsible>
            ) : (
                line
            )}
        </Trace>
    );
}

function Step({
    icon,
    title,
    description,
    status,
    children,
    defaultOpen,
}: {
    icon: ReactNode;
    title: string;
    description?: string;
    status?: 'running' | 'error' | 'pending';
    children?: ReactNode;
    defaultOpen?: boolean;
}) {
    const line = (
        <TraceLine status={status}>
            <TraceIcon>{icon}</TraceIcon>
            <TraceTitle>{title}</TraceTitle>
            {description && <TraceDescription>{description}</TraceDescription>}
        </TraceLine>
    );

    if (!children) {
        return line;
    }

    return (
        <TraceCollapsible defaultOpen={defaultOpen}>
            <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
            <TraceCollapsibleContent className="text-sm">
                {children}
            </TraceCollapsibleContent>
        </TraceCollapsible>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'status',
        title: 'Status',
        description: 'Done, running, failed and pending steps.',
        render: () => (
            <Trace className="max-w-md">
                <Step
                    icon={<CheckIcon />}
                    title="Installed dependencies"
                    description="8 sec"
                />
                <Step
                    icon={<TriangleAlertIcon />}
                    title="Type check failed"
                    description="2 errors"
                    status="error"
                />
                <Step
                    icon={<Spinner />}
                    title="Fixing resources/js/lib/tokens.ts"
                    status="running"
                />
                <Step
                    icon={<CircleDashedIcon />}
                    title="Run the test suite"
                    status="pending"
                />
            </Trace>
        ),
    },
    {
        name: 'links',
        title: 'Clickable lines',
        description: 'Wrap a line in a link or a button.',
        render: () => (
            <Trace className="max-w-md">
                <a href="#docs">
                    <TraceLine>
                        <TraceIcon>
                            <GlobeIcon />
                        </TraceIcon>
                        <TraceTitle>
                            Read the Tailwind theme variables guide
                        </TraceTitle>
                    </TraceLine>
                </a>
                <button type="button">
                    <TraceLine>
                        <TraceIcon>
                            <FilePenLineIcon />
                        </TraceIcon>
                        <TraceTitle>Edited themes/forest.json</TraceTitle>
                        <TraceDescription>+6 −2</TraceDescription>
                    </TraceLine>
                </button>
            </Trace>
        ),
    },
    {
        name: 'agent-run',
        title: 'Agent run',
        description: 'Each step opens on its reasoning, results or output.',
        render: () => (
            <Trace className="max-w-lg">
                <Step
                    icon={<BrainIcon />}
                    title="Planned the change"
                    description="4 sec"
                >
                    The badge needs a success variant. The semantic layer
                    already has a success pair, so two component tokens are
                    enough.
                </Step>
                <Step
                    icon={<SearchIcon />}
                    title="Searched for “success-subtle”"
                    description="3 results"
                    defaultOpen
                >
                    <ul className="grid gap-1 font-mono text-xs">
                        <li>tokens/semantic.json</li>
                        <li>themes/forest.json</li>
                        <li>ui/toast.tsx</li>
                    </ul>
                </Step>
                <Step
                    icon={<TerminalIcon />}
                    title="Ran the linter"
                    description="exit 1"
                    status="error"
                    defaultOpen
                >
                    <CodeBlock size="sm" variant="destructive">
                        <CodeBlockContent>
                            <CodeBlockLine>ui/badge.tsx:17</CodeBlockLine>
                            <CodeBlockLine>
                                Unknown token --badge-sucess-background
                            </CodeBlockLine>
                        </CodeBlockContent>
                    </CodeBlock>
                </Step>
                <Step
                    icon={<FilePenLineIcon />}
                    title="Fixed the token name"
                    description="+1 −1"
                />
                <Step
                    icon={<Spinner />}
                    title="Running the linter again"
                    status="running"
                />
            </Trace>
        ),
    },
    {
        name: 'nested',
        title: 'Nested agents',
        description: 'A trace inside the details of a step.',
        render: () => (
            <Trace className="max-w-md">
                <Step
                    icon={<BotIcon />}
                    title="Delegated the documentation"
                    description="2 agents"
                    defaultOpen
                >
                    <Trace>
                        <Step
                            icon={<CheckIcon />}
                            title="Wrote the overview"
                            description="31 sec"
                        />
                        <Step
                            icon={<Spinner />}
                            title="Writing the token reference"
                            status="running"
                        />
                    </Trace>
                </Step>
            </Trace>
        ),
    },
    {
        name: 'in-chat',
        title: 'In an answer',
        description: 'The work first, collapsed, then the conclusion.',
        render: () => (
            <div className="grid w-full max-w-lg gap-6">
                <Message align="end">
                    <MessageContent>
                        <Bubble align="end">
                            <BubbleContent>
                                Which components use the overlay blur?
                            </BubbleContent>
                        </Bubble>
                    </MessageContent>
                </Message>
                <Message>
                    <MessageContent>
                        <Trace>
                            <Step
                                icon={<BrainIcon />}
                                title="Worked for 12 seconds"
                                description="3 steps"
                            >
                                <Trace>
                                    <Step
                                        icon={<SearchIcon />}
                                        title="Searched the token references"
                                    />
                                    <Step
                                        icon={<FileCode2Icon />}
                                        title="Read 4 item files"
                                    />
                                    <Step
                                        icon={<CheckIcon />}
                                        title="Checked the presets"
                                    />
                                </Trace>
                            </Step>
                        </Trace>
                        <Bubble variant="ghost">
                            <BubbleContent>
                                Four of them: dialog, alert dialog, sheet and
                                drawer. The mono preset turns it off for all.
                            </BubbleContent>
                        </Bubble>
                    </MessageContent>
                </Message>
            </div>
        ),
    },
];
