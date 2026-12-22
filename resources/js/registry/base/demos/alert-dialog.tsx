import {
    BluetoothIcon,
    LogOutIcon,
    ShieldAlertIcon,
    Trash2Icon,
} from 'lucide-react';
import { useState } from 'react';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/registry/base/ui/alert-dialog';
import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    size?: 'default' | 'sm';
    title?: string;
    description?: string;
    action?: string;
    media?: boolean;
    destructive?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { size, title, description, action, media, destructive } =
        props as PlaygroundProps;

    return (
        <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" />}>
                Open alert dialog
            </AlertDialogTrigger>
            <AlertDialogContent size={size}>
                <AlertDialogHeader>
                    {media && (
                        <AlertDialogMedia>
                            <Trash2Icon />
                        </AlertDialogMedia>
                    )}
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        variant={destructive ? 'destructive' : 'default'}
                    >
                        {action}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function TypeToConfirm() {
    const [value, setValue] = useState('');

    return (
        <AlertDialog onOpenChange={() => setValue('')}>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
                <Trash2Icon data-icon="inline-start" />
                Delete workspace
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete acme-inc?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Four registries and their release history will be lost.
                        This cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="grid gap-2">
                    <Label htmlFor="alert-dialog-demo-confirm">
                        Type acme-inc to confirm
                    </Label>
                    <Input
                        id="alert-dialog-demo-confirm"
                        autoComplete="off"
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Keep workspace</AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        disabled={value !== 'acme-inc'}
                    >
                        Delete workspace
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function AsyncAction() {
    const [open, setOpen] = useState(false);
    const [pending, setPending] = useState(false);

    return (
        <AlertDialog
            open={open}
            onOpenChange={(next) => {
                if (!pending) {
                    setOpen(next);
                }
            }}
        >
            <AlertDialogTrigger render={<Button />}>
                Publish release
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Publish version 2.0.0?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Published versions are immutable. Fixes need a new
                        version number.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={pending}>
                        Not yet
                    </AlertDialogCancel>
                    <AlertDialogAction
                        disabled={pending}
                        onClick={() => {
                            setPending(true);
                            window.setTimeout(() => {
                                setPending(false);
                                setOpen(false);
                            }, 1500);
                        }}
                    >
                        {pending && <Spinner data-icon="inline-start" />}
                        {pending ? 'Publishing' : 'Publish'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'confirmation',
        title: 'Confirmation',
        description: 'Name the action on the button instead of "OK".',
        render: () => (
            <AlertDialog>
                <AlertDialogTrigger render={<Button variant="outline" />}>
                    <LogOutIcon data-icon="inline-start" />
                    Leave team
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Leave the design systems team?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            You will lose access to its private registries. An
                            owner can invite you back.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Stay</AlertDialogCancel>
                        <AlertDialogAction>Leave team</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        ),
    },
    {
        name: 'small',
        title: 'Small size',
        description: 'size="sm" centres the text and splits the footer evenly.',
        render: () => (
            <AlertDialog>
                <AlertDialogTrigger render={<Button variant="outline" />}>
                    <BluetoothIcon data-icon="inline-start" />
                    Pair a device
                </AlertDialogTrigger>
                <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                        <AlertDialogMedia>
                            <BluetoothIcon />
                        </AlertDialogMedia>
                        <AlertDialogTitle>
                            Allow accessory to connect?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Studio Display wants to connect to this computer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Not now</AlertDialogCancel>
                        <AlertDialogAction>Allow</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        ),
    },
    {
        name: 'media',
        title: 'Destructive with media',
        description: 'Recolour the media tile from the call site.',
        render: () => (
            <AlertDialog>
                <AlertDialogTrigger render={<Button variant="destructive" />}>
                    Revoke token
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogMedia className="bg-destructive-subtle text-destructive">
                            <ShieldAlertIcon />
                        </AlertDialogMedia>
                        <AlertDialogTitle>Revoke this token?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Every pipeline that signs in with ci-deploy will
                            fail on its next run.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction variant="destructive">
                            Revoke token
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        ),
    },
    {
        name: 'type-to-confirm',
        title: 'Type to confirm',
        description: 'The action unlocks once the name matches.',
        render: () => <TypeToConfirm />,
    },
    {
        name: 'async',
        title: 'Pending action',
        description:
            'Controlled: the dialog stays open until the work is done.',
        render: () => <AsyncAction />,
    },
];
