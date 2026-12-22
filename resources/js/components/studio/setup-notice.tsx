import { KeyRoundIcon } from 'lucide-react';

import { CopyLine } from '@/components/common/copy-button';
import { Alert, AlertDescription, AlertTitle } from '@/registry/base/ui/alert';

export function SetupNotice() {
    return (
        <Alert className="gap-y-1 text-xs">
            <KeyRoundIcon />
            <AlertTitle>Connect Claude to generate components</AlertTitle>
            <AlertDescription className="grid gap-2 text-xs">
                <div>
                    Create a key in the Claude Console, add it to{' '}
                    <code className="font-mono">.env</code> at the root of this
                    project, then reload this page. The key stays on your
                    machine.
                </div>
                <CopyLine
                    value="ANTHROPIC_API_KEY="
                    label="Variable name"
                    className="w-full max-w-sm text-foreground"
                />
            </AlertDescription>
        </Alert>
    );
}
