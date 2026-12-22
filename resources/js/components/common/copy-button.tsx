import { CopyIcon } from 'lucide-react';

import { copyText } from '@/lib/clipboard';
import { Button } from '@/registry/base/ui/button';

interface CopyButtonProps {
    value: string;
    /** What is copied, used by the accessible name and the toast. */
    label: string;
    className?: string;
}

export function CopyButton({ value, label, className }: CopyButtonProps) {
    return (
        <Button
            variant="ghost"
            size="icon-xs"
            className={className}
            aria-label={`Copy ${label.toLowerCase()}`}
            title={`Copy ${label.toLowerCase()}`}
            onClick={() => void copyText(value, label)}
        >
            <CopyIcon />
        </Button>
    );
}

/** Single-line value with its copy button, for commands and urls. */
export function CopyLine({ value, label, className }: CopyButtonProps) {
    return (
        <div
            className={`flex min-w-0 items-center gap-1 rounded-md border border-border bg-muted/40 py-0.5 pr-0.5 pl-2.5 ${className ?? ''}`}
        >
            <code className="min-w-0 flex-1 scrollbar-none overflow-x-auto font-mono text-xs whitespace-nowrap">
                {value}
            </code>
            <CopyButton value={value} label={label} />
        </div>
    );
}
