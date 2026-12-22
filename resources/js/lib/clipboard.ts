import { toast } from '@/registry/base/ui/toast';

export async function copyText(value: string, label = 'Text') {
    try {
        await navigator.clipboard.writeText(value);
        toast.add({ title: `${label} copied`, type: 'success', timeout: 2000 });
    } catch {
        toast.add({
            title: 'Could not reach the clipboard',
            description: 'Select the text and copy it manually.',
            type: 'error',
        });
    }
}
