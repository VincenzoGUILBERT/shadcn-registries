import { XIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { useMedia } from '@/registry/base/hooks/use-media';
import { Button } from '@/registry/base/ui/button';

export function Card({ children }: { children: ReactNode }) {
    const isWide = useMedia();

    return (
        <div className="shadow-raised rounded-md bg-background">
            {children}
            {isWide && (
                <Button>
                    <XIcon />
                </Button>
            )}
        </div>
    );
}
