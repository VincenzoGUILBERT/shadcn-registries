import { ComponentIcon, TerminalIcon } from 'lucide-react';
import { useState } from 'react';

import { CopyLine } from '@/components/common/copy-button';
import { EmptyState } from '@/components/common/empty-state';
import { defaultValues, PropsPanel } from '@/components/item/props-panel';
import { PreviewCanvas } from '@/components/preview/preview-canvas';
import { hasDemoModule } from '@/lib/demos';
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from '@/registry/base/ui/resizable';
import type { DraftDetail } from '@/types/studio';

function MissingDemo({ isGenerating }: { isGenerating: boolean }) {
    if (!import.meta.env.DEV) {
        return (
            <EmptyState
                icon={TerminalIcon}
                title="Preview needs the development server"
                description="This page runs on a production build, made before the draft existed. Start the development server, then reload."
            >
                <CopyLine value="composer dev" label="Command" />
            </EmptyState>
        );
    }

    return (
        <EmptyState
            icon={ComponentIcon}
            title="Nothing to preview yet"
            description={
                isGenerating
                    ? 'The component appears here as soon as its demo is written.'
                    : 'Send a message to have the component and its demo written.'
            }
        />
    );
}

export function DraftPreview({
    draft,
    isGenerating,
}: {
    draft: DraftDetail;
    isGenerating: boolean;
}) {
    const [changes, setChanges] = useState({});
    const values = { ...defaultValues(draft.controls), ...changes };

    if (
        draft.files.some(({ content }) => content === null) ||
        !hasDemoModule(draft.alias, draft.item)
    ) {
        return (
            <div className="flex h-full">
                <MissingDemo isGenerating={isGenerating} />
            </div>
        );
    }

    return (
        <ResizablePanelGroup orientation="vertical">
            <ResizablePanel
                id="canvas"
                defaultSize="72%"
                minSize="30%"
                style={{ overflow: 'hidden' }}
            >
                {/* Tokens of a draft are not in the app stylesheet. */}
                <style>{draft.css}</style>
                <PreviewCanvas
                    registry={draft.alias}
                    item={draft.item}
                    values={values}
                />
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel
                id="controls"
                defaultSize="28%"
                minSize="10%"
                style={{ overflow: 'hidden' }}
            >
                <PropsPanel
                    controls={draft.controls}
                    values={values}
                    onChange={setChanges}
                />
            </ResizablePanel>
        </ResizablePanelGroup>
    );
}
