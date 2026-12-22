import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/registry/base/ui/card';
import { Skeleton } from '@/registry/base/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/registry/base/ui/table';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    lines?: number;
    avatar?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { lines = 3, avatar } = props as PlaygroundProps;

    return (
        <div
            role="status"
            aria-label="Loading"
            className="flex w-full max-w-sm gap-4"
        >
            {avatar && <Skeleton className="size-10 rounded-full" />}
            <div className="grid flex-1 content-start gap-2.5">
                {Array.from({ length: lines }, (_, index) => (
                    <Skeleton
                        key={index}
                        className={
                            index === lines - 1 ? 'h-4 w-2/3' : 'h-4 w-full'
                        }
                    />
                ))}
            </div>
        </div>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'shapes',
        title: 'Shapes',
        description: 'Size and round it like the element it stands in for.',
        render: () => (
            <div className="flex flex-wrap items-center gap-4">
                <Skeleton className="size-10 rounded-full" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-5 w-16 rounded-4xl" />
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-16 w-28 rounded-xl" />
            </div>
        ),
    },
    {
        name: 'card',
        title: 'Card',
        render: () => (
            <Card
                role="status"
                aria-label="Loading article"
                className="w-full max-w-sm"
            >
                <CardHeader>
                    <Skeleton className="h-5 w-3/5" />
                    <Skeleton className="h-4 w-4/5" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="aspect-video w-full" />
                </CardContent>
                <CardFooter className="justify-between">
                    <Skeleton className="h-5 w-16 rounded-4xl" />
                    <Skeleton className="h-8 w-20" />
                </CardFooter>
            </Card>
        ),
    },
    {
        name: 'list',
        title: 'List of members',
        render: () => (
            <div
                role="status"
                aria-label="Loading members"
                className="grid w-full max-w-sm gap-4"
            >
                {['w-32', 'w-40', 'w-28'].map((width) => (
                    <div key={width} className="flex items-center gap-3">
                        <Skeleton className="size-8 rounded-full" />
                        <div className="grid flex-1 gap-1.5">
                            <Skeleton className={`h-3.5 ${width}`} />
                            <Skeleton className="h-3 w-48" />
                        </div>
                        <Skeleton className="h-7 w-16" />
                    </div>
                ))}
            </div>
        ),
    },
    {
        name: 'table',
        title: 'Table',
        description: 'Keep the real headers: only the data is unknown.',
        render: () => (
            <div className="w-full max-w-lg">
                <Table aria-busy>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Project</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">
                                Installs
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {['w-36', 'w-28', 'w-44', 'w-32'].map((width) => (
                            <TableRow key={width}>
                                <TableCell>
                                    <Skeleton className={`h-4 ${width}`} />
                                </TableCell>
                                <TableCell>
                                    <Skeleton className="h-5 w-16 rounded-4xl" />
                                </TableCell>
                                <TableCell>
                                    <Skeleton className="ml-auto h-4 w-12" />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        ),
    },
];
