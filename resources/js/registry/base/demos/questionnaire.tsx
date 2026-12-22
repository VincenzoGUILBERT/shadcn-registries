import { CheckIcon, RotateCcwIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import { Card, CardContent } from '@/registry/base/ui/card';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/registry/base/ui/empty';
import {
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoiceDescription,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireInput,
    QuestionnaireItem,
    QuestionnaireNext,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireSkip,
    QuestionnaireSubmit,
    QuestionnaireTitle,
} from '@/registry/base/ui/questionnaire';
import type { DemoExample } from '@/types/registry';

const usages = [
    {
        value: 'product',
        label: 'In a product',
        description: 'One application, themed for its brand.',
    },
    {
        value: 'agency',
        label: 'Across client projects',
        description: 'The same components with a preset per client.',
    },
    {
        value: 'library',
        label: 'As a public library',
        description: 'Published for other teams to install.',
    },
];

interface PlaygroundProps {
    shortcuts?: 'none' | 'letters' | 'numbers';
    title?: string;
    multiple?: boolean;
    descriptions?: boolean;
    disabled?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { shortcuts, title, multiple, descriptions, disabled } =
        props as PlaygroundProps;

    return (
        <Questionnaire
            key={`${shortcuts}-${multiple}-${disabled}`}
            shortcuts={shortcuts === 'none' ? undefined : shortcuts}
            onSubmit={(event) => event.preventDefault()}
            className="max-w-md"
        >
            <QuestionnaireItem name="demo-usage" multiple={multiple} required>
                <QuestionnaireTitle>{title}</QuestionnaireTitle>
                <QuestionnaireChoices>
                    {usages.map((usage, index) => (
                        <QuestionnaireChoice
                            key={usage.value}
                            value={usage.value}
                            defaultChecked={index === 0}
                            disabled={disabled && index === 2}
                        >
                            {usage.label}
                            {descriptions && (
                                <QuestionnaireChoiceDescription>
                                    {usage.description}
                                </QuestionnaireChoiceDescription>
                            )}
                        </QuestionnaireChoice>
                    ))}
                </QuestionnaireChoices>
            </QuestionnaireItem>
            <QuestionnaireActions>
                <QuestionnaireSubmit />
            </QuestionnaireActions>
        </Questionnaire>
    );
}

function OnboardingFlow() {
    const [submitted, setSubmitted] = useState(false);

    if (submitted) {
        return (
            <Empty className="max-w-md border">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <CheckIcon />
                    </EmptyMedia>
                    <EmptyTitle>Your registry is ready</EmptyTitle>
                    <EmptyDescription>
                        We used your answers to choose its first components.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSubmitted(false)}
                    >
                        <RotateCcwIcon data-icon="inline-start" />
                        Start again
                    </Button>
                </EmptyContent>
            </Empty>
        );
    }

    return (
        <Card className="w-full max-w-md">
            <CardContent>
                <Questionnaire
                    onSubmit={(event) => {
                        event.preventDefault();
                        setSubmitted(true);
                    }}
                >
                    <QuestionnaireProgress />
                    <QuestionnaireItem name="framework" required>
                        <QuestionnaireTitle>
                            Which framework do you use?
                        </QuestionnaireTitle>
                        <QuestionnaireChoices>
                            <QuestionnaireChoice value="laravel">
                                Laravel with Inertia
                            </QuestionnaireChoice>
                            <QuestionnaireChoice value="next">
                                Next.js
                            </QuestionnaireChoice>
                            <QuestionnaireChoice value="vite">
                                Vite
                            </QuestionnaireChoice>
                        </QuestionnaireChoices>
                        <QuestionnaireError>
                            Choose a framework to continue.
                        </QuestionnaireError>
                    </QuestionnaireItem>
                    <QuestionnaireItem name="surfaces" multiple>
                        <QuestionnaireTitle>
                            What are you building?
                        </QuestionnaireTitle>
                        <QuestionnaireDescription>
                            Select all that apply.
                        </QuestionnaireDescription>
                        <QuestionnaireChoices>
                            <QuestionnaireChoice value="dashboard">
                                Dashboards
                            </QuestionnaireChoice>
                            <QuestionnaireChoice value="marketing">
                                Marketing pages
                            </QuestionnaireChoice>
                            <QuestionnaireChoice value="chat">
                                Chat and agents
                            </QuestionnaireChoice>
                        </QuestionnaireChoices>
                    </QuestionnaireItem>
                    <QuestionnaireItem name="registry-name" required>
                        <QuestionnaireTitle>
                            What should we call your registry?
                        </QuestionnaireTitle>
                        <QuestionnaireDescription>
                            It becomes the namespace, for example @acme.
                        </QuestionnaireDescription>
                        <QuestionnaireInput
                            aria-label="Registry name"
                            placeholder="acme"
                        />
                        <QuestionnaireError>
                            Enter a name to finish.
                        </QuestionnaireError>
                    </QuestionnaireItem>
                    <QuestionnaireActions>
                        <QuestionnairePrevious />
                        <QuestionnaireSkip />
                        <QuestionnaireNext />
                        <QuestionnaireSubmit>
                            Create registry
                        </QuestionnaireSubmit>
                    </QuestionnaireActions>
                </Questionnaire>
            </CardContent>
        </Card>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'flow',
        title: 'Complete flow',
        description:
            'Required, optional and free-text steps with progress. Continue without an answer to see the error.',
        render: () => <OnboardingFlow />,
    },
    {
        name: 'multiple',
        title: 'Multiple choice',
        render: () => (
            <Questionnaire
                className="max-w-md"
                onSubmit={(event) => event.preventDefault()}
            >
                <QuestionnaireItem name="presets" multiple>
                    <QuestionnaireTitle>
                        Which presets should we generate?
                    </QuestionnaireTitle>
                    <QuestionnaireDescription>
                        You can add more later.
                    </QuestionnaireDescription>
                    <QuestionnaireChoices className="sm:grid-cols-2">
                        <QuestionnaireChoice value="ocean" defaultChecked>
                            Ocean
                        </QuestionnaireChoice>
                        <QuestionnaireChoice value="forest" defaultChecked>
                            Forest
                        </QuestionnaireChoice>
                        <QuestionnaireChoice value="sunset">
                            Sunset
                        </QuestionnaireChoice>
                        <QuestionnaireChoice value="mono" disabled>
                            Mono
                        </QuestionnaireChoice>
                    </QuestionnaireChoices>
                </QuestionnaireItem>
            </Questionnaire>
        ),
    },
    {
        name: 'shortcuts',
        title: 'Keyboard shortcuts',
        description: 'shortcuts="letters" shows the key next to each choice.',
        render: () => (
            <Questionnaire
                className="max-w-md"
                shortcuts="letters"
                onSubmit={(event) => event.preventDefault()}
            >
                <QuestionnaireItem name="permission">
                    <QuestionnaireTitle>
                        The agent wants to edit 3 files in themes/
                    </QuestionnaireTitle>
                    <QuestionnaireChoices>
                        <QuestionnaireChoice value="once">
                            Allow once
                            <QuestionnaireChoiceDescription>
                                Ask again for the next change.
                            </QuestionnaireChoiceDescription>
                        </QuestionnaireChoice>
                        <QuestionnaireChoice value="session">
                            Allow for this session
                            <QuestionnaireChoiceDescription>
                                Limited to the themes folder.
                            </QuestionnaireChoiceDescription>
                        </QuestionnaireChoice>
                        <QuestionnaireChoice value="deny">
                            Deny
                        </QuestionnaireChoice>
                    </QuestionnaireChoices>
                </QuestionnaireItem>
            </Questionnaire>
        ),
    },
    {
        name: 'free-text',
        title: 'Free text and error',
        render: () => (
            <Questionnaire
                className="max-w-md"
                onSubmit={(event) => event.preventDefault()}
            >
                <QuestionnaireItem name="domain" invalid>
                    <QuestionnaireTitle>
                        Where will the registry be hosted?
                    </QuestionnaireTitle>
                    <QuestionnaireInput
                        aria-label="Registry domain"
                        defaultValue="registry.example"
                    />
                    <QuestionnaireError>
                        This domain does not resolve.
                    </QuestionnaireError>
                </QuestionnaireItem>
                <QuestionnaireActions>
                    <QuestionnaireSubmit>Check again</QuestionnaireSubmit>
                </QuestionnaireActions>
            </Questionnaire>
        ),
    },
];
