import { createInertiaApp } from '@inertiajs/react';

import { AppShell } from '@/components/shell/app-shell';

const appName = import.meta.env.VITE_APP_NAME || 'Registry Forge';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: () => AppShell,
    progress: {
        color: 'var(--primary)',
    },
});
