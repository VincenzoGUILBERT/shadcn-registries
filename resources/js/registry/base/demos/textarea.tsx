import type { ComponentProps } from 'react';
import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '@/registry/base/ui/field';
import { Textarea } from '@/registry/base/ui/textarea';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { invalid, ...rest } = props as ComponentProps<typeof Textarea> & {
        invalid?: boolean;
    };

    return (
        <Textarea
            aria-label="Playground textarea"
            aria-invalid={invalid || undefined}
            className="max-w-sm"
            {...rest}
        />
    );
}

const limit = 160;

function CountedTextarea() {
    const [value, setValue] = useState(
        'Buttons, fields and overlays that follow a single set of tokens.',
    );
    const over = value.length > limit;

    return (
        <Field className="max-w-sm" data-invalid={over || undefined}>
            <FieldLabel htmlFor="textarea-demo-summary">Summary</FieldLabel>
            <Textarea
                id="textarea-demo-summary"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                aria-invalid={over || undefined}
                aria-describedby="textarea-demo-summary-count"
            />
            <div className="flex justify-between gap-4 text-sm text-muted-foreground">
                <span>Shown in search results.</span>
                <span id="textarea-demo-summary-count" className="tabular-nums">
                    {value.length}/{limit}
                </span>
            </div>
        </Field>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'with-label',
        title: 'With label and hint',
        render: () => (
            <Field className="max-w-sm">
                <FieldLabel htmlFor="textarea-demo-notes">
                    Release notes
                </FieldLabel>
                <Textarea
                    id="textarea-demo-notes"
                    placeholder="What changed, and who does it affect?"
                    aria-describedby="textarea-demo-notes-hint"
                />
                <FieldDescription id="textarea-demo-notes-hint">
                    Markdown is supported.
                </FieldDescription>
            </Field>
        ),
    },
    {
        name: 'grows',
        title: 'Grows with content',
        description: 'Set max-height to make it scroll past a point.',
        render: () => (
            <Textarea
                aria-label="Changelog"
                className="max-h-40 max-w-sm"
                defaultValue={
                    '2.4.0\n- Every component reads its colours from tokens\n- Four presets: ocean, sunset, forest, mono\n- Radio cards highlight the selected option'
                }
            />
        ),
    },
    {
        name: 'invalid',
        title: 'Invalid',
        render: () => (
            <Field className="max-w-sm" data-invalid>
                <FieldLabel htmlFor="textarea-demo-reason">
                    Reason for the rollback
                </FieldLabel>
                <Textarea
                    id="textarea-demo-reason"
                    defaultValue="Broken"
                    aria-invalid
                    aria-describedby="textarea-demo-reason-error"
                />
                <FieldError id="textarea-demo-reason-error">
                    Write at least 20 characters so the team has context.
                </FieldError>
            </Field>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled and read-only',
        render: () => (
            <div className="grid w-full max-w-sm gap-3">
                <Textarea
                    disabled
                    aria-label="Archived note"
                    defaultValue="This thread is archived."
                />
                <Textarea
                    readOnly
                    aria-label="Generated tokens"
                    className="font-mono"
                    defaultValue={
                        '--textarea-radius: var(--radius-md);\n--textarea-border: var(--input);'
                    }
                />
            </div>
        ),
    },
    {
        name: 'counter',
        title: 'Character count',
        description: 'Turns invalid past 160 characters.',
        render: () => <CountedTextarea />,
    },
    {
        name: 'feedback-form',
        title: 'Feedback form',
        render: () => (
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Send feedback</CardTitle>
                    <CardDescription>
                        We read every message and reply within two days.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Textarea
                        aria-label="Feedback"
                        className="min-h-24"
                        placeholder="The token editor could…"
                    />
                </CardContent>
                <CardFooter className="justify-end gap-2">
                    <Button variant="ghost">Cancel</Button>
                    <Button>Send feedback</Button>
                </CardFooter>
            </Card>
        ),
    },
];
