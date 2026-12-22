import type { ComponentProps } from 'react';
import type { LabelProps } from 'recharts';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Label,
    LabelList,
    Line,
    LineChart,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    Radar,
    RadarChart,
    XAxis,
    YAxis,
} from 'recharts';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import type { ChartConfig } from '@/registry/base/ui/chart';
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/registry/base/ui/chart';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    type?: 'bar' | 'line' | 'area';
    indicator?: ComponentProps<typeof ChartTooltipContent>['indicator'];
    legend?: boolean;
    grid?: boolean;
    hideLabel?: boolean;
}

const visitors = [
    { month: 'January', desktop: 1860, mobile: 800 },
    { month: 'February', desktop: 3050, mobile: 2000 },
    { month: 'March', desktop: 2370, mobile: 1200 },
    { month: 'April', desktop: 1730, mobile: 1900 },
    { month: 'May', desktop: 2090, mobile: 1300 },
    { month: 'June', desktop: 2140, mobile: 1400 },
];

const visitorsConfig = {
    desktop: { label: 'Desktop', color: 'var(--chart-2)' },
    mobile: { label: 'Mobile', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const shortMonth = (month: string) => month.slice(0, 3);

export default function Demo(props: Record<string, unknown>) {
    const { type, indicator, legend, grid, hideLabel } =
        props as PlaygroundProps;

    // Recharts reads its children directly, so the shared parts are an array.
    const shared = [
        grid && <CartesianGrid key="grid" vertical={false} />,
        <XAxis
            key="x"
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={shortMonth}
        />,
        <ChartTooltip
            key="tooltip"
            content={
                <ChartTooltipContent
                    indicator={indicator}
                    hideLabel={hideLabel}
                />
            }
        />,
        legend && <ChartLegend key="legend" content={<ChartLegendContent />} />,
    ];
    const margin = { left: 12, right: 12 };

    return (
        <ChartContainer
            config={visitorsConfig}
            className="w-full max-w-lg"
            aria-label="Visitors per month, by device"
        >
            {type === 'line' ? (
                <LineChart accessibilityLayer data={visitors} margin={margin}>
                    {shared}
                    {(['desktop', 'mobile'] as const).map((key) => (
                        <Line
                            key={key}
                            dataKey={key}
                            type="monotone"
                            stroke={`var(--color-${key})`}
                            strokeWidth={2}
                            dot={false}
                        />
                    ))}
                </LineChart>
            ) : type === 'area' ? (
                <AreaChart accessibilityLayer data={visitors} margin={margin}>
                    {shared}
                    {(['desktop', 'mobile'] as const).map((key) => (
                        <Area
                            key={key}
                            dataKey={key}
                            type="monotone"
                            stackId="visitors"
                            fill={`var(--color-${key})`}
                            fillOpacity={0.4}
                            stroke={`var(--color-${key})`}
                            strokeWidth={2}
                        />
                    ))}
                </AreaChart>
            ) : (
                <BarChart accessibilityLayer data={visitors} margin={margin}>
                    {shared}
                    {(['desktop', 'mobile'] as const).map((key) => (
                        <Bar
                            key={key}
                            dataKey={key}
                            fill={`var(--color-${key})`}
                            radius={4}
                        />
                    ))}
                </BarChart>
            )}
        </ChartContainer>
    );
}

const installs = [
    { week: 'Jan 6', button: 420, card: 240, dialog: 180 },
    { week: 'Jan 13', button: 510, card: 260, dialog: 210 },
    { week: 'Jan 20', button: 480, card: 310, dialog: 190 },
    { week: 'Jan 27', button: 640, card: 350, dialog: 260 },
    { week: 'Feb 3', button: 720, card: 330, dialog: 310 },
    { week: 'Feb 10', button: 690, card: 410, dialog: 290 },
    { week: 'Feb 17', button: 840, card: 460, dialog: 350 },
    { week: 'Feb 24', button: 910, card: 480, dialog: 420 },
];

const installsConfig = {
    button: { label: 'Button', color: 'var(--chart-1)' },
    card: { label: 'Card', color: 'var(--chart-2)' },
    dialog: { label: 'Dialog', color: 'var(--chart-4)' },
} satisfies ChartConfig;

const referrers = [
    { source: 'Search', visits: 4820 },
    { source: 'Direct', visits: 3140 },
    { source: 'Documentation', visits: 2260 },
    { source: 'Social', visits: 1180 },
    { source: 'Newsletter', visits: 640 },
];

const latency = [
    { time: '00:00', p50: 82, p95: 210 },
    { time: '03:00', p50: 78, p95: 190 },
    { time: '06:00', p50: 85, p95: 240 },
    { time: '09:00', p50: 121, p95: 380 },
    { time: '12:00', p50: 134, p95: 420 },
    { time: '15:00', p50: 128, p95: 360 },
    { time: '18:00', p50: 104, p95: 290 },
    { time: '21:00', p50: 90, p95: 230 },
];

const plans = [
    { plan: 'solo', seats: 420, fill: 'var(--color-solo)' },
    { plan: 'team', seats: 310, fill: 'var(--color-team)' },
    { plan: 'enterprise', seats: 180, fill: 'var(--color-enterprise)' },
];

const plansConfig = {
    seats: { label: 'Seats' },
    solo: { label: 'Solo', color: 'var(--chart-1)' },
    team: { label: 'Team', color: 'var(--chart-2)' },
    enterprise: { label: 'Enterprise', color: 'var(--chart-4)' },
} satisfies ChartConfig;

const totalSeats = plans.reduce((sum, { seats }) => sum + seats, 0);

/** Total in the hole, whichever view box Recharts hands to the label. */
function DonutTotal({ viewBox }: LabelProps) {
    if (!viewBox) {
        return null;
    }

    const [x, y] =
        'cx' in viewBox
            ? [viewBox.cx ?? 0, viewBox.cy ?? 0]
            : [
                  (viewBox.x ?? 0) + (viewBox.width ?? 0) / 2,
                  (viewBox.y ?? 0) + (viewBox.height ?? 0) / 2,
              ];

    return (
        <text textAnchor="middle" dominantBaseline="middle">
            <tspan
                x={x}
                y={y - 6}
                className="fill-foreground text-3xl font-semibold tabular-nums"
            >
                {totalSeats}
            </tspan>
            <tspan x={x} y={y + 18} className="fill-muted-foreground">
                seats
            </tspan>
        </text>
    );
}

const scores = [
    { area: 'Contrast', current: 92, previous: 70 },
    { area: 'Keyboard', current: 84, previous: 76 },
    { area: 'Labels', current: 96, previous: 81 },
    { area: 'Motion', current: 71, previous: 58 },
    { area: 'Focus', current: 88, previous: 62 },
    { area: 'Structure', current: 79, previous: 74 },
];

export const examples: DemoExample[] = [
    {
        name: 'stacked-area',
        title: 'Stacked area',
        description: 'Parts of a total over time.',
        render: () => (
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>Installs by component</CardTitle>
                    <CardDescription>
                        Weekly, January to February
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        config={installsConfig}
                        className="aspect-auto h-56 w-full"
                    >
                        <AreaChart
                            accessibilityLayer
                            data={installs}
                            margin={{ left: 12, right: 12 }}
                        >
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="week"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                            />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            {(['dialog', 'card', 'button'] as const).map(
                                (key) => (
                                    <Area
                                        key={key}
                                        dataKey={key}
                                        type="monotone"
                                        stackId="installs"
                                        fill={`var(--color-${key})`}
                                        fillOpacity={0.6}
                                        stroke={`var(--color-${key})`}
                                        strokeWidth={2}
                                    />
                                ),
                            )}
                            <ChartLegend content={<ChartLegendContent />} />
                        </AreaChart>
                    </ChartContainer>
                </CardContent>
            </Card>
        ),
    },
    {
        name: 'horizontal-bars',
        title: 'Horizontal bars',
        description:
            'Ranked categories with their value at the end of the bar.',
        render: () => (
            <ChartContainer
                config={{
                    visits: { label: 'Visits', color: 'var(--chart-2)' },
                }}
                className="aspect-auto h-52 w-full max-w-lg"
                aria-label="Visits by referrer"
            >
                <BarChart
                    accessibilityLayer
                    data={referrers}
                    layout="vertical"
                    margin={{ right: 44 }}
                >
                    <YAxis
                        dataKey="source"
                        type="category"
                        tickLine={false}
                        axisLine={false}
                        width={116}
                    />
                    <XAxis dataKey="visits" type="number" hide />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="line" />}
                    />
                    <Bar
                        dataKey="visits"
                        fill="var(--color-visits)"
                        radius={[0, 4, 4, 0]}
                        barSize={20}
                    >
                        <LabelList
                            dataKey="visits"
                            position="right"
                            offset={8}
                            className="fill-foreground tabular-nums"
                            formatter={(value) =>
                                Number(value).toLocaleString('en-US')
                            }
                        />
                    </Bar>
                </BarChart>
            </ChartContainer>
        ),
    },
    {
        name: 'lines',
        title: 'Two lines, dashed indicator',
        description: 'Median and 95th percentile share one axis.',
        render: () => (
            <ChartContainer
                config={{
                    p95: { label: '95th percentile', color: 'var(--chart-1)' },
                    p50: { label: 'Median', color: 'var(--chart-2)' },
                }}
                className="aspect-auto h-56 w-full max-w-2xl"
                aria-label="Response time over a day"
            >
                <LineChart
                    accessibilityLayer
                    data={latency}
                    margin={{ left: 0, right: 12, top: 8 }}
                >
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="time"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                    />
                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={64}
                        tickCount={4}
                        tickFormatter={(value) => `${value} ms`}
                    />
                    <ChartTooltip
                        content={
                            <ChartTooltipContent
                                indicator="dashed"
                                className="min-w-44"
                            />
                        }
                    />
                    {(['p95', 'p50'] as const).map((key) => (
                        <Line
                            key={key}
                            dataKey={key}
                            type="monotone"
                            stroke={`var(--color-${key})`}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4 }}
                        />
                    ))}
                    <ChartLegend content={<ChartLegendContent />} />
                </LineChart>
            </ChartContainer>
        ),
    },
    {
        name: 'donut',
        title: 'Donut',
        description: 'The total sits in the hole.',
        render: () => (
            <ChartContainer
                config={plansConfig}
                className="aspect-square h-64"
                aria-label="Seats by plan"
            >
                <PieChart>
                    <ChartTooltip
                        cursor={false}
                        content={
                            <ChartTooltipContent hideLabel nameKey="plan" />
                        }
                    />
                    <Pie
                        data={plans}
                        dataKey="seats"
                        nameKey="plan"
                        innerRadius="60%"
                        outerRadius="90%"
                        stroke="var(--background)"
                        strokeWidth={2}
                    >
                        <Label position="center" content={DonutTotal} />
                    </Pie>
                    <ChartLegend
                        content={<ChartLegendContent nameKey="plan" />}
                    />
                </PieChart>
            </ChartContainer>
        ),
    },
    {
        name: 'radar',
        title: 'Radar',
        description: 'Two audits compared on six criteria.',
        render: () => (
            <ChartContainer
                config={{
                    current: { label: 'March audit', color: 'var(--chart-1)' },
                    previous: {
                        label: 'December audit',
                        color: 'var(--chart-2)',
                    },
                }}
                className="aspect-square h-80"
                aria-label="Accessibility scores"
            >
                <RadarChart data={scores} outerRadius="65%">
                    <PolarGrid />
                    <PolarAngleAxis dataKey="area" />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="line" />}
                    />
                    {(['current', 'previous'] as const).map((key) => (
                        <Radar
                            key={key}
                            dataKey={key}
                            fill={`var(--color-${key})`}
                            fillOpacity={key === 'current' ? 0.25 : 0}
                            stroke={`var(--color-${key})`}
                            strokeWidth={2}
                        />
                    ))}
                    <ChartLegend content={<ChartLegendContent />} />
                </RadarChart>
            </ChartContainer>
        ),
    },
    {
        name: 'sparkline',
        title: 'Sparkline in a stat card',
        description:
            'No axes: the number carries the value, the line the trend.',
        render: () => (
            <Card size="sm" className="w-full max-w-xs">
                <CardHeader>
                    <CardDescription>Button installs</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums group-data-[size=sm]/card:text-2xl">
                        910
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        config={installsConfig}
                        className="aspect-auto h-12 w-full"
                    >
                        <LineChart
                            accessibilityLayer
                            data={installs}
                            margin={{ top: 4, bottom: 4, left: 4, right: 4 }}
                        >
                            <XAxis dataKey="week" hide />
                            <ChartTooltip
                                content={
                                    <ChartTooltipContent indicator="line" />
                                }
                            />
                            <Line
                                dataKey="button"
                                type="monotone"
                                stroke="var(--chart-2)"
                                strokeWidth={2}
                                dot={false}
                            />
                        </LineChart>
                    </ChartContainer>
                </CardContent>
            </Card>
        ),
    },
];
