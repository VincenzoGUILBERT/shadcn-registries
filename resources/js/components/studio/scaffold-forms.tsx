import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import {
    FormField,
    inputClass,
    OptionSelect,
} from '@/components/studio/form-field';
import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import type { StudioRegistry } from '@/types/studio';

function defaultParent(registries: StudioRegistry[]): string {
    return registries.some(({ name }) => name === 'base') ? 'base' : '';
}

export function NewRegistryForm({
    registries,
}: {
    registries: StudioRegistry[];
}) {
    const form = useForm({
        name: '',
        extends: defaultParent(registries),
        prefix: '',
    });
    // Same default as `php artisan registry:make`.
    const suggestedPrefix =
        form.data.extends && form.data.name ? `${form.data.name}-` : '';

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            prefix: data.prefix || suggestedPrefix,
        }));
        form.post('/studio/registries');
    };

    return (
        <form onSubmit={submit} className="grid gap-3">
            <div>
                <h2 className="text-sm font-semibold">New registry</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                    A namespace of its own, with its manifest and empty token
                    files.
                </p>
            </div>
            <FormField label="Name" error={form.errors.name}>
                {(control) => (
                    <Input
                        {...control}
                        className={`${inputClass} font-mono`}
                        value={form.data.name}
                        placeholder="motion"
                        autoComplete="off"
                        spellCheck={false}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                    />
                )}
            </FormField>
            <div className="grid grid-cols-2 items-start gap-3">
                <FormField label="Extends" error={form.errors.extends}>
                    {(control) => (
                        <OptionSelect
                            {...control}
                            value={form.data.extends}
                            options={[
                                ...registries.map(({ name, namespace }) => ({
                                    value: name,
                                    label: namespace,
                                })),
                                { value: '', label: 'Nothing' },
                            ]}
                            onValueChange={(parent) =>
                                form.setData('extends', parent)
                            }
                        />
                    )}
                </FormField>
                <FormField label="Item prefix" error={form.errors.prefix}>
                    {(control) => (
                        <Input
                            {...control}
                            className={`${inputClass} font-mono`}
                            value={form.data.prefix}
                            placeholder={suggestedPrefix || 'none'}
                            autoComplete="off"
                            spellCheck={false}
                            onChange={(event) =>
                                form.setData('prefix', event.target.value)
                            }
                        />
                    )}
                </FormField>
            </div>
            <Button
                type="submit"
                variant="outline"
                size="sm"
                className="w-fit"
                disabled={!form.data.name.trim() || form.processing}
            >
                Create registry
            </Button>
        </form>
    );
}

export function NewComponentForm({
    registries,
}: {
    registries: StudioRegistry[];
}) {
    const form = useForm({
        registry: defaultParent(registries) || registries[0].name,
        name: '',
        category: '',
    });
    const categories =
        registries.find(({ name }) => name === form.data.registry)
            ?.categories ?? [];
    const category = form.data.category || categories[0] || '';

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({ ...data, category }));
        form.post('/studio/items');
    };

    return (
        <form onSubmit={submit} className="grid gap-3">
            <div>
                <h2 className="text-sm font-semibold">New blank component</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                    Source, metadata and demo to fill in yourself, straight in
                    the registry.
                </p>
            </div>
            <FormField label="Name" error={form.errors.name}>
                {(control) => (
                    <Input
                        {...control}
                        className={`${inputClass} font-mono`}
                        value={form.data.name}
                        placeholder="stat-tile"
                        autoComplete="off"
                        spellCheck={false}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                    />
                )}
            </FormField>
            <div className="grid grid-cols-2 items-start gap-3">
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
                                form.setData((data) => ({
                                    ...data,
                                    registry,
                                    category: '',
                                }))
                            }
                        />
                    )}
                </FormField>
                {categories.length > 0 && (
                    <FormField label="Category" error={form.errors.category}>
                        {(control) => (
                            <OptionSelect
                                {...control}
                                value={category}
                                options={categories.map((name) => ({
                                    value: name,
                                    label: name,
                                }))}
                                onValueChange={(next) =>
                                    form.setData('category', next)
                                }
                            />
                        )}
                    </FormField>
                )}
            </div>
            <Button
                type="submit"
                variant="outline"
                size="sm"
                className="w-fit"
                disabled={!form.data.name.trim() || form.processing}
            >
                Create component
            </Button>
        </form>
    );
}
