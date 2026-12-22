import { createRoot } from 'react-dom/client';

import { PreviewApp } from '@/components/preview/preview-app';
import { followParentTheme, forwardShortcuts } from '@/lib/preview';

const container = document.getElementById('preview');

if (container && window.parent !== window) {
    followParentTheme();
    forwardShortcuts();
    createRoot(container).render(<PreviewApp />);
}
