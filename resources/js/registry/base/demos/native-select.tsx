import { Button } from '@/registry/base/ui/button';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import {
    NativeSelect,
    NativeSelectOptGroup,
    NativeSelectOption,
} from '@/registry/base/ui/native-select';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    size?: 'sm' | 'default';
    disabled?: boolean;
    invalid?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { size, disabled, invalid } = props as PlaygroundProps;

    return (
        <NativeSelect
            size={size}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-label="Status"
            defaultValue="progress"
            className="w-48"
        >
            <NativeSelectOption value="todo">To do</NativeSelectOption>
            <NativeSelectOption value="progress">
                In progress
            </NativeSelectOption>
            <NativeSelectOption value="review">In review</NativeSelectOption>
            <NativeSelectOption value="done">Done</NativeSelectOption>
        </NativeSelect>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                <NativeSelect size="sm" aria-label="Rows per page">
                    <NativeSelectOption>10 rows</NativeSelectOption>
                    <NativeSelectOption>25 rows</NativeSelectOption>
                    <NativeSelectOption>50 rows</NativeSelectOption>
                </NativeSelect>
                <NativeSelect aria-label="Sort by">
                    <NativeSelectOption>Last updated</NativeSelectOption>
                    <NativeSelectOption>Name</NativeSelectOption>
                    <NativeSelectOption>Installs</NativeSelectOption>
                </NativeSelect>
            </div>
        ),
    },
    {
        name: 'groups',
        title: 'Option groups',
        render: () => (
            <div className="grid w-full max-w-xs gap-2">
                <Label htmlFor="native-select-demo-assignee">Assignee</Label>
                <NativeSelect
                    id="native-select-demo-assignee"
                    className="w-full"
                    defaultValue=""
                >
                    <NativeSelectOption value="">Nobody yet</NativeSelectOption>
                    <NativeSelectOptGroup label="Design">
                        <NativeSelectOption value="ada">
                            Ada Lovelace
                        </NativeSelectOption>
                        <NativeSelectOption value="katherine">
                            Katherine Johnson
                        </NativeSelectOption>
                    </NativeSelectOptGroup>
                    <NativeSelectOptGroup label="Engineering">
                        <NativeSelectOption value="grace">
                            Grace Hopper
                        </NativeSelectOption>
                        <NativeSelectOption value="margaret" disabled>
                            Margaret Hamilton (away)
                        </NativeSelectOption>
                    </NativeSelectOptGroup>
                </NativeSelect>
            </div>
        ),
    },
    {
        name: 'states',
        title: 'States',
        description: 'Disabled and invalid.',
        render: () => (
            <div className="grid w-full max-w-md gap-4 sm:grid-cols-2">
                <div className="grid content-start gap-2">
                    <Label htmlFor="native-select-demo-currency">
                        Currency
                    </Label>
                    <NativeSelect
                        id="native-select-demo-currency"
                        className="w-full"
                        disabled
                    >
                        <NativeSelectOption>Euro (EUR)</NativeSelectOption>
                    </NativeSelect>
                    <p className="text-sm text-muted-foreground">
                        Fixed after the first invoice.
                    </p>
                </div>
                <div className="grid content-start gap-2">
                    <Label htmlFor="native-select-demo-country">Country</Label>
                    <NativeSelect
                        id="native-select-demo-country"
                        className="w-full"
                        aria-invalid
                        aria-describedby="native-select-demo-country-error"
                    >
                        <NativeSelectOption value="">
                            Select a country
                        </NativeSelectOption>
                        <NativeSelectOption>France</NativeSelectOption>
                        <NativeSelectOption>Portugal</NativeSelectOption>
                        <NativeSelectOption>Spain</NativeSelectOption>
                    </NativeSelect>
                    <p
                        id="native-select-demo-country-error"
                        className="text-sm text-destructive"
                    >
                        We need this to work out the tax.
                    </p>
                </div>
            </div>
        ),
    },
    {
        name: 'phone',
        title: 'Next to an input',
        description: 'Same height, border and focus ring as the other fields.',
        render: () => (
            <form
                className="flex w-full max-w-md flex-wrap items-end gap-2"
                onSubmit={(event) => event.preventDefault()}
            >
                <NativeSelect aria-label="Country code" defaultValue="+33">
                    <NativeSelectOption value="+33">FR +33</NativeSelectOption>
                    <NativeSelectOption value="+49">DE +49</NativeSelectOption>
                    <NativeSelectOption value="+351">
                        PT +351
                    </NativeSelectOption>
                </NativeSelect>
                <Input
                    type="tel"
                    aria-label="Phone number"
                    placeholder="6 12 34 56 78"
                    className="flex-1"
                />
                <Button type="submit">Send code</Button>
            </form>
        ),
    },
];
