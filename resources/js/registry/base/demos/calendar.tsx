import { CalendarIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';

import { Button } from '@/registry/base/ui/button';
import { Calendar } from '@/registry/base/ui/calendar';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import { Field, FieldLabel } from '@/registry/base/ui/field';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/registry/base/ui/popover';
import type { DemoExample } from '@/types/registry';

type PlaygroundProps = Pick<
    ComponentProps<typeof Calendar>,
    'captionLayout' | 'numberOfMonths' | 'showOutsideDays' | 'showWeekNumber'
> & { mode?: 'single' | 'multiple' | 'range'; disabled?: boolean };

const march = (day: number) => new Date(2026, 2, day);

export default function Demo(props: Record<string, unknown>) {
    const { mode, ...rest } = props as PlaygroundProps;
    const shared = {
        className: 'rounded-lg border',
        defaultMonth: march(1),
        startMonth: new Date(2024, 0),
        endMonth: new Date(2028, 11),
        ...rest,
    };

    return <PlaygroundCalendar key={mode} mode={mode} shared={shared} />;
}

function PlaygroundCalendar({
    mode,
    shared,
}: {
    mode: PlaygroundProps['mode'];
    shared: Omit<PlaygroundProps, 'mode'>;
}) {
    const [day, setDay] = useState<Date | undefined>(march(12));
    const [days, setDays] = useState<Date[] | undefined>([
        march(4),
        march(12),
        march(19),
    ]);
    const [range, setRange] = useState<DateRange | undefined>({
        from: march(10),
        to: march(18),
    });

    if (mode === 'multiple') {
        return (
            <Calendar
                mode="multiple"
                selected={days}
                onSelect={setDays}
                {...shared}
            />
        );
    }

    if (mode === 'range') {
        return (
            <Calendar
                mode="range"
                selected={range}
                onSelect={setRange}
                {...shared}
            />
        );
    }

    return (
        <Calendar mode="single" selected={day} onSelect={setDay} {...shared} />
    );
}

const longDate = new Intl.DateTimeFormat('en', { dateStyle: 'long' });
const shortDate = new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
});

function DatePicker() {
    const [open, setOpen] = useState(false);
    const [date, setDate] = useState<Date | undefined>();

    return (
        <Field className="max-w-xs">
            <FieldLabel htmlFor="calendar-demo-due">Due date</FieldLabel>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                    render={
                        <Button
                            id="calendar-demo-due"
                            variant="outline"
                            className="justify-start font-normal"
                        />
                    }
                >
                    <CalendarIcon data-icon="inline-start" />
                    {date ? longDate.format(date) : 'Pick a date'}
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                    <Calendar
                        mode="single"
                        defaultMonth={date ?? march(1)}
                        selected={date}
                        onSelect={(next) => {
                            setDate(next);
                            setOpen(false);
                        }}
                    />
                </PopoverContent>
            </Popover>
        </Field>
    );
}

function StayPicker() {
    const [range, setRange] = useState<DateRange | undefined>({
        from: march(26),
        to: new Date(2026, 3, 3),
    });

    return (
        <Calendar
            mode="range"
            numberOfMonths={2}
            showOutsideDays={false}
            defaultMonth={march(1)}
            selected={range}
            onSelect={setRange}
            className="rounded-lg border"
        />
    );
}

const slots = ['09:00', '10:30', '14:00', '16:30'];

function Booking() {
    const [date, setDate] = useState<Date | undefined>(march(18));
    const [slot, setSlot] = useState('10:30');

    return (
        <Card className="w-fit">
            <CardHeader>
                <CardTitle>Book a design review</CardTitle>
                <CardDescription>30 minutes, video call.</CardDescription>
            </CardHeader>
            <CardContent className="gap-4 sm:flex-row">
                <Calendar
                    mode="single"
                    required
                    defaultMonth={march(1)}
                    selected={date}
                    onSelect={setDate}
                    disabled={{ dayOfWeek: [0, 6] }}
                    className="p-0"
                />
                <div className="grid content-start gap-2 sm:w-24">
                    {slots.map((time) => (
                        <Button
                            key={time}
                            size="sm"
                            variant={time === slot ? 'default' : 'outline'}
                            aria-pressed={time === slot}
                            className="tabular-nums"
                            onClick={() => setSlot(time)}
                        >
                            {time}
                        </Button>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="justify-between gap-4 border-t">
                <span className="text-muted-foreground tabular-nums">
                    {date && `${shortDate.format(date)}, ${slot}`}
                </span>
                <Button size="sm">Confirm</Button>
            </CardFooter>
        </Card>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'range',
        title: 'Range over two months',
        render: () => <StayPicker />,
    },
    {
        name: 'dropdowns',
        title: 'Month and year menus',
        description: 'Faster than arrows for dates far away.',
        render: () => (
            <Calendar
                mode="single"
                captionLayout="dropdown"
                defaultMonth={new Date(1994, 5)}
                selected={new Date(1994, 5, 16)}
                startMonth={new Date(1940, 0)}
                endMonth={new Date(2010, 11)}
                className="rounded-lg border"
            />
        ),
    },
    {
        name: 'disabled-days',
        title: 'Unavailable days',
        description: 'Week numbers on; weekends and past days are disabled.',
        render: () => (
            <Calendar
                mode="single"
                showWeekNumber
                defaultMonth={march(1)}
                selected={march(20)}
                disabled={[{ before: march(9) }, { dayOfWeek: [0, 6] }]}
                className="rounded-lg border"
            />
        ),
    },
    {
        name: 'large-cells',
        title: 'Larger cells',
        description: 'Override --cell-size on one instance.',
        render: () => (
            <Calendar
                mode="multiple"
                defaultMonth={march(1)}
                selected={[march(3), march(10), march(17)]}
                className="rounded-lg border [--cell-size:--spacing(11)]"
            />
        ),
    },
    {
        name: 'date-picker',
        title: 'Date picker',
        description: 'In a popover that closes once a day is picked.',
        render: () => <DatePicker />,
    },
    {
        name: 'booking',
        title: 'Booking',
        render: () => <Booking />,
    },
];
