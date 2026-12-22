import { Head } from '@inertiajs/react';

import { DraftList } from '@/components/studio/draft-list';
import { PromptComposer } from '@/components/studio/prompt-composer';
import {
    NewComponentForm,
    NewRegistryForm,
} from '@/components/studio/scaffold-forms';
import { SetupNotice } from '@/components/studio/setup-notice';
import type {
    DraftSummary,
    StudioRegistry,
    StudioSettings,
} from '@/types/studio';

interface StudioIndexProps {
    settings: StudioSettings;
    registries: StudioRegistry[];
    drafts: DraftSummary[];
}

export default function StudioIndex({
    settings,
    registries,
    drafts,
}: StudioIndexProps) {
    const hasRegistries = registries.length > 0;

    return (
        <div className="flex h-full scrollbar-thin overflow-y-auto max-xl:flex-col">
            <Head title="AI Studio" />
            <div className="min-w-0 flex-1">
                <div className="grid gap-4 border-b border-border p-5">
                    <div>
                        <h1 className="text-sm font-semibold">
                            Generate a component
                        </h1>
                        <p className="mt-1 max-w-prose text-xs text-muted-foreground">
                            Claude writes the source, its tokens and a demo as a
                            draft. Nothing enters a registry before you promote
                            it.
                        </p>
                    </div>
                    {!settings.isConfigured && <SetupNotice />}
                    {hasRegistries ? (
                        <PromptComposer
                            settings={settings}
                            registries={registries}
                        />
                    ) : (
                        <p className="text-xs text-muted-foreground">
                            Create a registry first: a component needs one to
                            take its tokens from.
                        </p>
                    )}
                </div>
                <DraftList drafts={drafts} />
            </div>
            <aside
                aria-label="Create without AI"
                className="grid content-start gap-6 border-border p-5 max-xl:border-t xl:w-80 xl:shrink-0 xl:border-l"
            >
                {hasRegistries && <NewComponentForm registries={registries} />}
                <NewRegistryForm registries={registries} />
            </aside>
        </div>
    );
}
