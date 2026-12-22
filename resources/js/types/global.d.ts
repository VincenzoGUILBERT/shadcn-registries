import type { AppShared, NavRegistry } from '@/types/registry';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            app: AppShared;
            nav: NavRegistry[];
            [key: string]: unknown;
        };
    }
}
