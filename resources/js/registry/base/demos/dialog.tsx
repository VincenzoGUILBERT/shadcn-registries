import { Trash2Icon, UserPlusIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/registry/base/ui/dialog';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    title?: string;
    description?: string;
    showCloseButton?: boolean;
    modal?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { title, description, showCloseButton, modal } =
        props as PlaygroundProps;

    return (
        <Dialog modal={modal}>
            <DialogTrigger render={<Button variant="outline" />}>
                Open dialog
            </DialogTrigger>
            <DialogContent showCloseButton={showCloseButton}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-2">
                    <Label htmlFor="dialog-demo-email">Email</Label>
                    <Input
                        id="dialog-demo-email"
                        type="email"
                        placeholder="ada@example.com"
                    />
                </div>
                <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>
                        Cancel
                    </DialogClose>
                    <DialogClose render={<Button />}>Send invite</DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function RenameDialog() {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('registry-forge');

    return (
        <div className="flex items-center gap-3">
            <span className="font-mono text-sm">{name}</span>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger render={<Button variant="outline" size="sm" />}>
                    Rename
                </DialogTrigger>
                <DialogContent>
                    <form
                        className="grid gap-6"
                        onSubmit={(event) => {
                            event.preventDefault();
                            const value = new FormData(event.currentTarget).get(
                                'name',
                            );

                            if (typeof value === 'string') {
                                setName(value);
                            }

                            setOpen(false);
                        }}
                    >
                        <DialogHeader>
                            <DialogTitle>Rename project</DialogTitle>
                            <DialogDescription>
                                Existing links redirect to the new name.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="dialog-demo-name">Name</Label>
                            <Input
                                id="dialog-demo-name"
                                name="name"
                                defaultValue={name}
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit">Rename</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

const terms = [
    'Components are copied into your repository, so you own the code from the first install.',
    'Tokens are plain CSS variables. Rename or remove them at any time.',
    'Presets only override variables; they never change markup.',
    'Effect registries extend the base and ship under their own prefix.',
    'Every release is validated against the registry schema before it is served.',
    'The linter rejects raw colours, literal lengths and fixed durations.',
    'Drafts stay local until you promote them.',
    'Older versions remain available under their release tag.',
];

export const examples: DemoExample[] = [
    {
        name: 'form',
        title: 'Form',
        description: 'Controlled: submitting closes the dialog.',
        render: () => <RenameDialog />,
    },
    {
        name: 'confirmation',
        title: 'Confirmation',
        description: 'No corner close button: the footer holds both answers.',
        render: () => (
            <Dialog>
                <DialogTrigger render={<Button variant="destructive" />}>
                    <Trash2Icon data-icon="inline-start" />
                    Delete registry
                </DialogTrigger>
                <DialogContent showCloseButton={false}>
                    <DialogHeader>
                        <DialogTitle>Delete this registry?</DialogTitle>
                        <DialogDescription>
                            Projects that already installed its components keep
                            them. New installs will fail.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose render={<Button variant="outline" />}>
                            Keep registry
                        </DialogClose>
                        <DialogClose render={<Button variant="destructive" />}>
                            Delete registry
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        ),
    },
    {
        name: 'scrollable',
        title: 'Scrollable content',
        description: 'The body scrolls; title and footer stay in view.',
        render: () => (
            <Dialog>
                <DialogTrigger render={<Button variant="outline" />}>
                    Read the terms
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Terms of use</DialogTitle>
                        <DialogDescription>
                            Last updated in March.
                        </DialogDescription>
                    </DialogHeader>
                    <ol className="grid max-h-48 scroll-fade-y list-decimal gap-3 overflow-y-auto pl-5">
                        {terms.map((term) => (
                            <li key={term}>{term}</li>
                        ))}
                    </ol>
                    <DialogFooter showCloseButton />
                </DialogContent>
            </Dialog>
        ),
    },
    {
        name: 'wide',
        title: 'Custom width',
        description: 'Override max-width from the call site.',
        render: () => (
            <Dialog>
                <DialogTrigger render={<Button variant="secondary" />}>
                    <UserPlusIcon data-icon="inline-start" />
                    Compare plans
                </DialogTrigger>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Choose a plan</DialogTitle>
                        <DialogDescription>
                            Switch or cancel whenever you like.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            ['Solo', 'One registry, public installs.'],
                            ['Team', 'Unlimited registries and presets.'],
                        ].map(([name, summary]) => (
                            <div
                                key={name}
                                className="grid gap-1 rounded-lg border p-4"
                            >
                                <span className="font-medium">{name}</span>
                                <span className="text-muted-foreground">
                                    {summary}
                                </span>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        ),
    },
];
