import { FileArchiveIcon, FileTextIcon, ImageIcon, XIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import {
    Progress,
    ProgressLabel,
    ProgressValue,
} from '@/registry/base/ui/progress';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    label?: string;
    value?: number;
    showValue?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { label, value = 0, showValue } = props as PlaygroundProps;

    return (
        <Progress value={value} className="w-full max-w-sm">
            <ProgressLabel>{label}</ProgressLabel>
            {showValue && <ProgressValue />}
        </Progress>
    );
}

function PublishProgress() {
    const [step, setStep] = useState(0);
    const running = step > 0 && step < 63;
    const label = running
        ? 'Publishing components'
        : step === 63
          ? 'All components published'
          : 'Ready to publish';

    useEffect(() => {
        if (!running) {
            return;
        }

        const timer = setTimeout(() => setStep(Math.min(63, step + 7)), 250);

        return () => clearTimeout(timer);
    }, [running, step]);

    return (
        <div className="grid w-full max-w-sm gap-4">
            <Progress value={step} max={63}>
                <ProgressLabel>{label}</ProgressLabel>
                <ProgressValue>{() => `${step} of 63`}</ProgressValue>
            </Progress>
            <Button
                variant="outline"
                size="sm"
                className="justify-self-start"
                disabled={running}
                onClick={() => setStep(7)}
            >
                {step === 63 ? 'Publish again' : 'Publish'}
            </Button>
        </div>
    );
}

const uploads = [
    { name: 'cover.png', size: '2.4 MB', value: 100, icon: ImageIcon },
    { name: 'icons.zip', size: '18 MB', value: 62, icon: FileArchiveIcon },
    { name: 'changelog.md', size: '6 KB', value: 8, icon: FileTextIcon },
];

export const examples: DemoExample[] = [
    {
        name: 'bar-only',
        title: 'Bar only',
        description: 'Without visible text, name it with aria-label.',
        render: () => (
            <div className="grid w-full max-w-sm gap-4">
                <Progress aria-label="Just started" value={12} />
                <Progress aria-label="Halfway" value={50} />
                <Progress aria-label="Complete" value={100} />
            </div>
        ),
    },
    {
        name: 'formats',
        title: 'Formatted value',
        description: 'format and max change the unit.',
        render: () => (
            <Progress
                value={7.2}
                max={10}
                format={{ style: 'unit', unit: 'gigabyte' }}
                className="w-full max-w-sm"
            >
                <ProgressLabel>Storage</ProgressLabel>
                <ProgressValue>{(value) => `${value} of 10 GB`}</ProgressValue>
            </Progress>
        ),
    },
    {
        name: 'live',
        title: 'Live progress',
        render: () => <PublishProgress />,
    },
    {
        name: 'quota',
        title: 'Usage',
        render: () => (
            <Card size="sm" className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Plan usage</CardTitle>
                    <CardDescription>Resets on 1 April.</CardDescription>
                </CardHeader>
                <CardContent className="gap-5">
                    <Progress value={74}>
                        <ProgressLabel>Installs</ProgressLabel>
                        <ProgressValue />
                    </Progress>
                    <Progress value={31}>
                        <ProgressLabel>AI generations</ProgressLabel>
                        <ProgressValue />
                    </Progress>
                </CardContent>
            </Card>
        ),
    },
    {
        name: 'uploads',
        title: 'File uploads',
        render: () => (
            <ul className="grid w-full max-w-md divide-y rounded-lg border">
                {uploads.map((upload) => (
                    <li
                        key={upload.name}
                        className="flex items-center gap-3 p-3"
                    >
                        <upload.icon className="size-4 shrink-0 text-muted-foreground" />
                        <Progress value={upload.value} className="flex-1 gap-2">
                            <ProgressLabel>{upload.name}</ProgressLabel>
                            <ProgressValue>
                                {(formatted) =>
                                    upload.value === 100
                                        ? upload.size
                                        : formatted
                                }
                            </ProgressValue>
                        </Progress>
                        <Button
                            size="icon-xs"
                            variant="ghost"
                            aria-label={`Remove ${upload.name}`}
                        >
                            <XIcon />
                        </Button>
                    </li>
                ))}
            </ul>
        ),
    },
];
