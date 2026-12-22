import {
    ArrowRightIcon,
    ChevronDownIcon,
    CopyIcon,
    DownloadIcon,
    EllipsisIcon,
    GitBranchIcon,
    PlusIcon,
    SaveIcon,
    SettingsIcon,
    Trash2Icon,
} from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '@/registry/base/ui/button';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample } from '@/types/registry';

type ButtonProps = ComponentProps<typeof Button>;

export default function Demo(props: Record<string, unknown>) {
    const { children, icon, size, ...rest } = props as Omit<
        ButtonProps,
        'children'
    > & { children?: string; icon?: boolean };

    if (typeof size === 'string' && size.startsWith('icon')) {
        return (
            <Button size={size} aria-label={children} {...rest}>
                <SaveIcon />
            </Button>
        );
    }

    return (
        <Button size={size} {...rest}>
            {icon && <SaveIcon data-icon="inline-start" />}
            {children}
        </Button>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'variants',
        title: 'Variants',
        description: 'One primary action per view; the others step back.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Button>Deploy</Button>
                <Button variant="outline">Preview</Button>
                <Button variant="secondary">Duplicate</Button>
                <Button variant="ghost">Dismiss</Button>
                <Button variant="destructive">Delete</Button>
                <Button variant="link">View logs</Button>
            </div>
        ),
    },
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Button size="xs">Extra small</Button>
                <Button size="sm">Small</Button>
                <Button>Default</Button>
                <Button size="lg">Large</Button>
            </div>
        ),
    },
    {
        name: 'icon-only',
        title: 'Icon only',
        description: 'Always give an icon button an accessible name.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Button size="icon-xs" variant="ghost" aria-label="Copy">
                    <CopyIcon />
                </Button>
                <Button size="icon-sm" variant="ghost" aria-label="More">
                    <EllipsisIcon />
                </Button>
                <Button size="icon" variant="outline" aria-label="Settings">
                    <SettingsIcon />
                </Button>
                <Button size="icon-lg" aria-label="New project">
                    <PlusIcon />
                </Button>
            </div>
        ),
    },
    {
        name: 'with-icon',
        title: 'With icon',
        description:
            'Mark the icon with data-icon="inline-start" or "inline-end" to balance the padding.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Button>
                    <PlusIcon data-icon="inline-start" />
                    New project
                </Button>
                <Button variant="outline">
                    <GitBranchIcon data-icon="inline-start" />
                    main
                    <ChevronDownIcon data-icon="inline-end" />
                </Button>
                <Button variant="secondary">
                    Continue
                    <ArrowRightIcon data-icon="inline-end" />
                </Button>
                <Button variant="destructive">
                    <Trash2Icon data-icon="inline-start" />
                    Delete project
                </Button>
            </div>
        ),
    },
    {
        name: 'states',
        title: 'States',
        description: 'Disabled, busy, invalid and popup-open.',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <Button disabled>Save changes</Button>
                <Button disabled>
                    <Spinner data-icon="inline-start" />
                    Saving
                </Button>
                <Button variant="outline" aria-invalid>
                    Connection failed
                </Button>
                <Button variant="outline" aria-expanded>
                    Options
                    <ChevronDownIcon data-icon="inline-end" />
                </Button>
            </div>
        ),
    },
    {
        name: 'as-link',
        title: 'As a link',
        description: 'Render an anchor while keeping the button styles.',
        render: () => (
            <Button
                variant="outline"
                nativeButton={false}
                render={<a href="#download" />}
            >
                <DownloadIcon data-icon="inline-start" />
                Download report
            </Button>
        ),
    },
];
