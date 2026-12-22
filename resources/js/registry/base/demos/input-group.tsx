import {
    ArrowUpIcon,
    CheckIcon,
    CopyIcon,
    EyeIcon,
    EyeOffIcon,
    LoaderCircleIcon,
    PaperclipIcon,
    SearchIcon,
} from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';

import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/registry/base/ui/field';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
    InputGroupText,
    InputGroupTextarea,
} from '@/registry/base/ui/input-group';
import { Kbd } from '@/registry/base/ui/kbd';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    align?: ComponentProps<typeof InputGroupAddon>['align'];
    addon?: 'icon' | 'text' | 'button' | 'kbd';
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { align, addon, placeholder, disabled, invalid } =
        props as PlaygroundProps;

    return (
        <InputGroup className="max-w-sm" data-disabled={disabled || undefined}>
            <InputGroupInput
                aria-label="Playground input group"
                placeholder={placeholder}
                disabled={disabled}
                aria-invalid={invalid || undefined}
            />
            <InputGroupAddon align={align}>
                {addon === 'icon' && <SearchIcon />}
                {addon === 'text' && <InputGroupText>@base/</InputGroupText>}
                {addon === 'button' && (
                    <InputGroupButton variant="secondary" disabled={disabled}>
                        Search
                    </InputGroupButton>
                )}
                {addon === 'kbd' && <Kbd>/</Kbd>}
            </InputGroupAddon>
        </InputGroup>
    );
}

function PasswordInput() {
    const [visible, setVisible] = useState(false);

    return (
        <InputGroup className="max-w-sm">
            <InputGroupInput
                aria-label="Password"
                type={visible ? 'text' : 'password'}
                defaultValue="correct horse battery"
            />
            <InputGroupAddon align="inline-end">
                <InputGroupButton
                    size="icon-xs"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    onClick={() => setVisible(!visible)}
                >
                    {visible ? <EyeOffIcon /> : <EyeIcon />}
                </InputGroupButton>
            </InputGroupAddon>
        </InputGroup>
    );
}

function CopyCommand() {
    const [copied, setCopied] = useState(false);

    return (
        <InputGroup className="max-w-sm">
            <InputGroupInput
                readOnly
                aria-label="Install command"
                className="font-mono"
                defaultValue="npx shadcn add @base/input-group"
            />
            <InputGroupAddon align="inline-end">
                <InputGroupButton
                    size="icon-xs"
                    aria-label={copied ? 'Copied' : 'Copy command'}
                    onClick={() => setCopied(true)}
                >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                </InputGroupButton>
            </InputGroupAddon>
        </InputGroup>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'icons',
        title: 'Icons and shortcuts',
        render: () => (
            <div className="grid w-full max-w-sm gap-3">
                <InputGroup>
                    <InputGroupInput
                        aria-label="Search components"
                        placeholder="Search 63 components"
                    />
                    <InputGroupAddon>
                        <SearchIcon />
                    </InputGroupAddon>
                    <InputGroupAddon align="inline-end">
                        <Kbd>Ctrl</Kbd>
                        <Kbd>K</Kbd>
                    </InputGroupAddon>
                </InputGroup>
                <InputGroup>
                    <InputGroupInput
                        aria-label="Slug"
                        defaultValue="glass-button"
                    />
                    <InputGroupAddon align="inline-end">
                        <LoaderCircleIcon className="animate-spin" />
                        Checking
                    </InputGroupAddon>
                </InputGroup>
            </div>
        ),
    },
    {
        name: 'text',
        title: 'Prefix and suffix',
        render: () => (
            <div className="grid w-full max-w-sm gap-3">
                <InputGroup>
                    <InputGroupInput
                        aria-label="Address"
                        placeholder="ui.acme.dev"
                    />
                    <InputGroupAddon>
                        <InputGroupText>https://</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
                <InputGroup>
                    <InputGroupInput
                        aria-label="Monthly price"
                        inputMode="decimal"
                        defaultValue="12.00"
                    />
                    <InputGroupAddon>
                        <InputGroupText>$</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupAddon align="inline-end">
                        <InputGroupText>per seat</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
            </div>
        ),
    },
    {
        name: 'buttons',
        title: 'Buttons',
        description: 'Reveal a password, copy a command.',
        render: () => (
            <div className="grid w-full max-w-sm gap-3">
                <PasswordInput />
                <CopyCommand />
            </div>
        ),
    },
    {
        name: 'textarea',
        title: 'With a textarea',
        description: 'Block addons sit above or below the text.',
        render: () => (
            <InputGroup className="max-w-md">
                <InputGroupTextarea
                    aria-label="Prompt"
                    placeholder="Describe the component you need"
                    className="min-h-20"
                />
                <InputGroupAddon align="block-end">
                    <InputGroupButton size="icon-xs" aria-label="Attach a file">
                        <PaperclipIcon />
                    </InputGroupButton>
                    <InputGroupText className="ml-auto text-xs tabular-nums">
                        0/2000
                    </InputGroupText>
                    <InputGroupButton
                        size="icon-xs"
                        variant="default"
                        aria-label="Send"
                    >
                        <ArrowUpIcon />
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
        ),
    },
    {
        name: 'states',
        title: 'States',
        description: 'Invalid and disabled apply to the whole frame.',
        render: () => (
            <div className="grid w-full max-w-sm gap-3">
                <InputGroup>
                    <InputGroupInput
                        aria-label="Domain"
                        defaultValue="acme dev"
                        aria-invalid
                    />
                    <InputGroupAddon>
                        <InputGroupText>https://</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
                <InputGroup data-disabled="true">
                    <InputGroupInput
                        aria-label="Search archive"
                        placeholder="Archive is read-only"
                        disabled
                    />
                    <InputGroupAddon>
                        <SearchIcon />
                    </InputGroupAddon>
                </InputGroup>
            </div>
        ),
    },
    {
        name: 'publish-form',
        title: 'In a form',
        render: () => (
            <FieldGroup className="max-w-sm gap-5">
                <Field data-invalid>
                    <FieldLabel htmlFor="input-group-demo-url">
                        Registry URL
                    </FieldLabel>
                    <InputGroup>
                        <InputGroupInput
                            id="input-group-demo-url"
                            defaultValue="base"
                            aria-invalid
                        />
                        <InputGroupAddon>
                            <InputGroupText>acme.dev/r/</InputGroupText>
                        </InputGroupAddon>
                    </InputGroup>
                    <FieldError>That address is already in use.</FieldError>
                </Field>
                <Field>
                    <FieldLabel htmlFor="input-group-demo-code">
                        Snippet
                    </FieldLabel>
                    <InputGroup>
                        <InputGroupTextarea
                            id="input-group-demo-code"
                            className="font-mono"
                            defaultValue={
                                '<InputGroup>\n  <InputGroupInput />\n</InputGroup>'
                            }
                        />
                        <InputGroupAddon
                            align="block-start"
                            className="border-b"
                        >
                            <InputGroupText className="font-mono text-xs">
                                search.tsx
                            </InputGroupText>
                            <InputGroupButton className="ml-auto">
                                <CopyIcon />
                                Copy
                            </InputGroupButton>
                        </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>
                        Shown on the component page.
                    </FieldDescription>
                </Field>
            </FieldGroup>
        ),
    },
];
