import type { ComponentProps } from 'react';

import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import type { DemoExample } from '@/types/registry';

export default function Demo(props: Record<string, unknown>) {
    const { invalid, ...rest } = props as ComponentProps<typeof Input> & {
        invalid?: boolean;
    };

    return (
        <Input
            key={rest.type}
            aria-label="Playground input"
            aria-invalid={invalid || undefined}
            className="max-w-xs"
            {...rest}
        />
    );
}

export const examples: DemoExample[] = [
    {
        name: 'with-label',
        title: 'With label and hint',
        render: () => (
            <div className="grid w-full max-w-xs gap-2">
                <Label htmlFor="input-demo-email">Email</Label>
                <Input
                    id="input-demo-email"
                    type="email"
                    placeholder="ada@example.com"
                    aria-describedby="input-demo-email-hint"
                />
                <p
                    id="input-demo-email-hint"
                    className="text-sm text-muted-foreground"
                >
                    Used for receipts and security alerts only.
                </p>
            </div>
        ),
    },
    {
        name: 'invalid',
        title: 'Invalid',
        description: 'Set aria-invalid and explain how to fix the value.',
        render: () => (
            <div className="grid w-full max-w-xs gap-2">
                <Label htmlFor="input-demo-slug">Project URL</Label>
                <Input
                    id="input-demo-slug"
                    defaultValue="Registry Forge"
                    aria-invalid
                    aria-describedby="input-demo-slug-error"
                />
                <p
                    id="input-demo-slug-error"
                    className="text-sm text-destructive"
                >
                    Use lowercase letters, numbers and dashes.
                </p>
            </div>
        ),
    },
    {
        name: 'types',
        title: 'Types',
        render: () => (
            <div className="grid w-full max-w-md gap-3 sm:grid-cols-2">
                <Input type="search" aria-label="Search" placeholder="Search" />
                <Input
                    type="password"
                    aria-label="Password"
                    defaultValue="correct horse"
                />
                <Input
                    type="number"
                    aria-label="Quantity"
                    defaultValue={12}
                    min={0}
                />
                <Input
                    type="date"
                    aria-label="Due date"
                    defaultValue="2026-03-14"
                />
            </div>
        ),
    },
    {
        name: 'file',
        title: 'File',
        render: () => (
            <div className="grid w-full max-w-xs gap-2">
                <Label htmlFor="input-demo-file">Theme file</Label>
                <Input id="input-demo-file" type="file" accept=".json" />
            </div>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled and read-only',
        render: () => (
            <div className="grid w-full max-w-xs gap-3">
                <Input
                    disabled
                    aria-label="Workspace"
                    defaultValue="acme-inc"
                />
                <Input
                    readOnly
                    aria-label="Install command"
                    className="font-mono"
                    defaultValue="npx shadcn add @base/input"
                />
            </div>
        ),
    },
    {
        name: 'inline-form',
        title: 'Inline form',
        render: () => (
            <form
                className="flex w-full max-w-sm gap-2"
                onSubmit={(event) => event.preventDefault()}
            >
                <Input
                    type="email"
                    aria-label="Email"
                    placeholder="you@example.com"
                    required
                />
                <Button type="submit">Subscribe</Button>
            </form>
        ),
    },
];
