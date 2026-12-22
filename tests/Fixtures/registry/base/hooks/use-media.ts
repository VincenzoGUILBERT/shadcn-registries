import { useState } from 'react';

import { isWide } from '@/registry/base/lib/media';

export function useMedia() {
    return useState(isWide)[0];
}
