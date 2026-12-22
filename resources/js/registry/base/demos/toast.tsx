import { useId } from 'react';

import { Button } from '@/registry/base/ui/button';
import { Toaster, createToastManager } from '@/registry/base/ui/toast';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    type?: string;
    title?: string;
    description?: string;
    timeout?: number;
    action?: boolean;
}

/* Each demo owns its manager, so a message shows in one viewport only. */
const playground = createToastManager();
const types = createToastManager();
const stack = createToastManager();
const undo = createToastManager();
const upload = createToastManager();
const persistent = createToastManager();

export default function Demo(props: Record<string, unknown>) {
    const { type, title, description, timeout, action } =
        props as PlaygroundProps;

    return (
        <Toaster toastManager={playground}>
            <Button
                variant="outline"
                onClick={() => {
                    const id = playground.add({
                        type,
                        title,
                        description,
                        timeout,
                        actionProps: action
                            ? {
                                  children: 'View',
                                  onClick: () => playground.close(id),
                              }
                            : undefined,
                    });
                }}
            >
                Show toast
            </Button>
        </Toaster>
    );
}

const messages = [
    {
        type: 'success',
        label: 'Success',
        title: 'Theme saved',
        description: 'Ocean is now the default preset.',
    },
    {
        type: 'info',
        label: 'Info',
        title: 'New version available',
        description: 'Reload to get 1.4.1.',
    },
    {
        type: 'warning',
        label: 'Warning',
        title: 'Two tokens are unused',
        description: 'They still ship with the registry.',
    },
    {
        type: 'error',
        label: 'Error',
        title: 'Publishing failed',
        description: 'button.tsx has 3 lint errors.',
    },
];

let count = 0;

function wait(milliseconds: number) {
    return new Promise<string>((resolve) => {
        window.setTimeout(() => resolve('tokens.json'), milliseconds);
    });
}

function PersistentToast() {
    const id = useId();

    return (
        <Toaster toastManager={persistent}>
            <Button
                variant="outline"
                onClick={() =>
                    persistent.add({
                        id,
                        type: 'warning',
                        title: 'You are offline',
                        description: 'Changes are kept on this device.',
                        timeout: 0,
                        priority: 'high',
                    })
                }
            >
                Go offline
            </Button>
            <Button
                variant="ghost"
                onClick={() =>
                    persistent.update(id, {
                        type: 'success',
                        title: 'Back online',
                        description: 'Everything is synced.',
                        timeout: 3000,
                    })
                }
            >
                Reconnect
            </Button>
        </Toaster>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'types',
        title: 'Types',
        description: 'The type picks the icon.',
        render: () => (
            <div className="flex flex-wrap gap-3">
                <Toaster toastManager={types}>
                    {messages.map(({ label, ...message }) => (
                        <Button
                            key={label}
                            variant="outline"
                            onClick={() => types.add(message)}
                        >
                            {label}
                        </Button>
                    ))}
                </Toaster>
            </div>
        ),
    },
    {
        name: 'stack',
        title: 'Stack',
        description:
            'Three at most. Hover the stack to expand it, swipe to dismiss.',
        render: () => (
            <Toaster toastManager={stack}>
                <Button
                    variant="outline"
                    onClick={() => {
                        count += 1;
                        stack.add({
                            title: `Build ${count} finished`,
                            description:
                                count % 2
                                    ? 'No warnings.'
                                    : 'One warning in card.tsx, about an unused token in the small size.',
                        });
                    }}
                >
                    Finish a build
                </Button>
            </Toaster>
        ),
    },
    {
        name: 'undo',
        title: 'Undo',
        description: 'actionProps adds a button.',
        render: () => (
            <Toaster toastManager={undo}>
                <Button
                    variant="destructive"
                    onClick={() => {
                        const id = undo.add({
                            title: 'Draft deleted',
                            description: 'pricing-card was removed.',
                            timeout: 8000,
                            actionProps: {
                                children: 'Undo',
                                onClick: () => {
                                    undo.close(id);
                                    undo.add({
                                        type: 'success',
                                        title: 'Draft restored',
                                    });
                                },
                            },
                        });
                    }}
                >
                    Delete draft
                </Button>
            </Toaster>
        ),
    },
    {
        name: 'promise',
        title: 'Promise',
        description: 'One toast follows the work from loading to done.',
        render: () => (
            <Toaster toastManager={upload}>
                <Button
                    variant="outline"
                    onClick={() =>
                        upload.promise(wait(2000), {
                            loading: 'Importing tokens',
                            success: (file) => ({
                                title: 'Tokens imported',
                                description: `184 values read from ${file}.`,
                            }),
                            error: 'The file could not be read',
                        })
                    }
                >
                    Import tokens
                </Button>
            </Toaster>
        ),
    },
    {
        name: 'persistent',
        title: 'Persistent',
        description:
            'timeout: 0 keeps it on screen; the same toast is updated later.',
        render: () => (
            <div className="flex flex-wrap gap-3">
                <PersistentToast />
            </div>
        ),
    },
];
