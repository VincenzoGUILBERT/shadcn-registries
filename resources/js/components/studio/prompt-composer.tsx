import { useForm } from '@inertiajs/react';
import { SparklesIcon } from 'lucide-react';
import type { FormEvent } from 'react';

import {
    FormField,
    inputClass,
    OptionSelect,
} from '@/components/studio/form-field';
import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import { Textarea } from '@/registry/base/ui/textarea';
import type { StudioRegistry, StudioSettings } from '@/types/studio';

const examples = [
    {
        item: 'stat',
        title: 'Stat tile',
        prompt: 'A stat tile: a label, a large figure and the change since last month with an up or down arrow. Two sizes, and a variant with a tinted background. Show me a row of three in an analytics dashboard.',
    },
    {
        item: 'file-drop',
        title: 'File drop zone',
        prompt: 'A drop zone for uploading files: dashed frame, icon, title and hint, and a button to browse. The frame reacts while a file is dragged over it. Include the disabled and error states.',
    },
    {
        item: 'pricing-plan',
        title: 'Pricing plan',
        prompt: 'A pricing plan built on the card: name, price per month, list of features with check marks, and a call to action. One variant stands out as the recommended plan. Show three plans side by side.',
    },
];

export function PromptComposer({
    settings,
    registries,
}: {
    settings: StudioSettings;
    registries: StudioRegistry[];
}) {
    const form = useForm({
        registry: (
            registries.find(({ name }) => name === 'base') ?? registries[0]
        ).name,
        item: '',
        model: settings.defaultModel,
        prompt: '',
    });
    const target = registries.find(({ name }) => name === form.data.registry);
    const isIncomplete = !form.data.item.trim() || !form.data.prompt.trim();

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/studio/drafts');
    };

    return (
        <form onSubmit={submit} className="grid gap-4">
            <FormField label="What should it do?" error={form.errors.prompt}>
                {(control) => (
                    <Textarea
                        {...control}
                        value={form.data.prompt}
                        onChange={(event) =>
                            form.setData('prompt', event.target.value)
                        }
                        placeholder="Describe its parts, its variants and states, and where you will use it."
                        className="min-h-28 text-sm shadow-none md:text-sm"
                    />
                )}
            </FormField>
            <div className="-mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                Start from
                {examples.map(({ item, title, prompt }) => (
                    <Button
                        key={item}
                        type="button"
                        variant="outline"
                        size="xs"
                        className="font-normal"
                        onClick={() =>
                            form.setData((data) => ({ ...data, item, prompt }))
                        }
                    >
                        {title}
                    </Button>
                ))}
            </div>
            <div className="grid items-start gap-3 md:grid-cols-3">
                <FormField
                    label="Name"
                    error={form.errors.item}
                    description={
                        target?.prefix &&
                        !form.data.item.startsWith(target.prefix) ? (
                            <>
                                Saved as{' '}
                                <code className="font-mono">
                                    {target.prefix}
                                    {form.data.item || '…'}
                                </code>
                            </>
                        ) : undefined
                    }
                >
                    {(control) => (
                        <Input
                            {...control}
                            className={`${inputClass} font-mono`}
                            value={form.data.item}
                            placeholder="stat-tile"
                            autoComplete="off"
                            spellCheck={false}
                            onChange={(event) =>
                                form.setData('item', event.target.value)
                            }
                        />
                    )}
                </FormField>
                <FormField label="Registry" error={form.errors.registry}>
                    {(control) => (
                        <OptionSelect
                            {...control}
                            value={form.data.registry}
                            options={registries.map(({ name, namespace }) => ({
                                value: name,
                                label: namespace,
                            }))}
                            onValueChange={(registry) =>
                                form.setData('registry', registry)
                            }
                        />
                    )}
                </FormField>
                <FormField label="Model" error={form.errors.model}>
                    {(control) => (
                        <OptionSelect
                            {...control}
                            value={form.data.model}
                            options={settings.models.map(
                                ({ id, label, description }) => ({
                                    value: id,
                                    label,
                                    description,
                                }),
                            )}
                            onValueChange={(model) =>
                                form.setData('model', model)
                            }
                        />
                    )}
                </FormField>
            </div>
            <Button
                type="submit"
                size="sm"
                className="w-fit"
                disabled={
                    !settings.isConfigured || isIncomplete || form.processing
                }
            >
                <SparklesIcon data-icon="inline-start" />
                Generate draft
            </Button>
        </form>
    );
}
