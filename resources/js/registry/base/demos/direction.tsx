import { useState } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import { DirectionProvider, useDirection } from '@/registry/base/ui/direction';
import { Input } from '@/registry/base/ui/input';
import { Label } from '@/registry/base/ui/label';
import { Slider } from '@/registry/base/ui/slider';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/registry/base/ui/tabs';
import type { DemoExample } from '@/types/registry';

type Direction = 'ltr' | 'rtl';

const copy = {
    ltr: {
        lang: 'en',
        title: 'Notifications',
        description: 'Choose when we write to you.',
        email: 'Email',
        volume: 'Volume',
        cancel: 'Cancel',
        save: 'Save',
        daily: 'Daily',
        weekly: 'Weekly',
        never: 'Never',
        dailyBody: 'A summary every morning.',
        weeklyBody: 'A summary every Sunday.',
        neverBody: 'No summary at all.',
    },
    rtl: {
        lang: 'ar',
        title: 'الإشعارات',
        description: 'اختر متى نراسلك.',
        email: 'البريد الإلكتروني',
        volume: 'مستوى الصوت',
        cancel: 'إلغاء',
        save: 'حفظ',
        daily: 'يومي',
        weekly: 'أسبوعي',
        never: 'أبدًا',
        dailyBody: 'ملخص كل صباح.',
        weeklyBody: 'ملخص كل يوم أحد.',
        neverBody: 'بدون أي ملخص.',
    },
};

function SettingsCard({ direction, id }: { direction: Direction; id: string }) {
    const text = copy[direction];

    return (
        <DirectionProvider direction={direction}>
            <Card dir={direction} lang={text.lang} className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>{text.title}</CardTitle>
                    <CardDescription>{text.description}</CardDescription>
                </CardHeader>
                <CardContent className="gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor={`direction-demo-${id}`}>
                            {text.email}
                        </Label>
                        <Input
                            id={`direction-demo-${id}`}
                            type="email"
                            placeholder="ada@example.com"
                        />
                    </div>
                    <div className="grid gap-3">
                        <span className="text-sm font-medium">
                            {text.volume}
                        </span>
                        <Slider defaultValue={[30]} aria-label={text.volume} />
                    </div>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                    <Button variant="outline">{text.cancel}</Button>
                    <Button>{text.save}</Button>
                </CardFooter>
            </Card>
        </DirectionProvider>
    );
}

export default function Demo(props: Record<string, unknown>) {
    const { direction = 'ltr' } = props as { direction?: Direction };

    return (
        <SettingsCard key={direction} direction={direction} id="playground" />
    );
}

function CurrentDirection() {
    const direction = useDirection();

    return (
        <span className="rounded-md border px-2 py-1 font-mono text-xs">
            {direction}
        </span>
    );
}

function DirectionToggle() {
    const [direction, setDirection] = useState<Direction>('rtl');

    return (
        <DirectionProvider direction={direction}>
            <div dir={direction} className="flex w-fit items-center gap-3">
                <CurrentDirection />
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                        setDirection(direction === 'rtl' ? 'ltr' : 'rtl')
                    }
                >
                    Switch direction
                </Button>
            </div>
        </DirectionProvider>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'side-by-side',
        title: 'Side by side',
        description:
            'Set dir on an ancestor for the layout, and the provider for keyboard and drag behaviour.',
        render: () => (
            <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
                <SettingsCard direction="ltr" id="ltr" />
                <SettingsCard direction="rtl" id="rtl" />
            </div>
        ),
    },
    {
        name: 'keyboard',
        title: 'Keyboard navigation',
        description:
            'Focus a tab: in a right-to-left list, the left arrow moves to the next one.',
        render: () => (
            <DirectionProvider direction="rtl">
                <Tabs
                    dir="rtl"
                    lang="ar"
                    defaultValue="daily"
                    className="w-full max-w-sm"
                >
                    <TabsList>
                        <TabsTrigger value="daily">
                            {copy.rtl.daily}
                        </TabsTrigger>
                        <TabsTrigger value="weekly">
                            {copy.rtl.weekly}
                        </TabsTrigger>
                        <TabsTrigger value="never">
                            {copy.rtl.never}
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="daily">
                        {copy.rtl.dailyBody}
                    </TabsContent>
                    <TabsContent value="weekly">
                        {copy.rtl.weeklyBody}
                    </TabsContent>
                    <TabsContent value="never">
                        {copy.rtl.neverBody}
                    </TabsContent>
                </Tabs>
            </DirectionProvider>
        ),
    },
    {
        name: 'hook',
        title: 'Reading the direction',
        description: 'useDirection returns the value of the closest provider.',
        render: () => <DirectionToggle />,
    },
];
