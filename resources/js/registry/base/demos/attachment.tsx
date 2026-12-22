import {
    ArrowUpIcon,
    DownloadIcon,
    FileCode2Icon,
    FileSpreadsheetIcon,
    FileTextIcon,
    FileUpIcon,
    PaperclipIcon,
    RotateCwIcon,
    TriangleAlertIcon,
    XIcon,
} from 'lucide-react';

import {
    Attachment,
    AttachmentAction,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentGroup,
    AttachmentMedia,
    AttachmentTitle,
    AttachmentTrigger,
} from '@/registry/base/ui/attachment';
import { Bubble, BubbleContent } from '@/registry/base/ui/bubble';
import { Button } from '@/registry/base/ui/button';
import { Message, MessageContent } from '@/registry/base/ui/message';
import { Spinner } from '@/registry/base/ui/spinner';
import type { DemoExample } from '@/types/registry';

const picture =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

interface PlaygroundProps {
    state?: 'idle' | 'uploading' | 'processing' | 'error' | 'done';
    size?: 'default' | 'sm' | 'xs';
    orientation?: 'horizontal' | 'vertical';
    title?: string;
    description?: string;
    image?: boolean;
}

export default function Demo(props: Record<string, unknown>) {
    const { state, size, orientation, title, description, image } =
        props as PlaygroundProps;
    const busy = state === 'uploading' || state === 'processing';

    return (
        <Attachment state={state} size={size} orientation={orientation}>
            <AttachmentMedia variant={image ? 'image' : 'icon'}>
                {image ? (
                    <img
                        alt=""
                        src={picture}
                        className="bg-linear-to-br from-chart-1 to-chart-3"
                    />
                ) : busy ? (
                    <Spinner />
                ) : state === 'error' ? (
                    <TriangleAlertIcon />
                ) : state === 'idle' ? (
                    <FileUpIcon />
                ) : (
                    <FileTextIcon />
                )}
            </AttachmentMedia>
            <AttachmentContent>
                <AttachmentTitle>{title}</AttachmentTitle>
                <AttachmentDescription>{description}</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
                <AttachmentAction aria-label="Remove">
                    <XIcon />
                </AttachmentAction>
            </AttachmentActions>
        </Attachment>
    );
}

const screenshots = [
    { name: 'home.png', gradient: 'bg-linear-to-br from-chart-1 to-chart-3' },
    {
        name: 'pricing.png',
        gradient: 'bg-linear-to-br from-chart-2 to-chart-4',
    },
    {
        name: 'checkout.png',
        gradient: 'bg-linear-to-br from-primary to-chart-2',
    },
    {
        name: 'account.png',
        gradient: 'bg-linear-to-br from-chart-4 to-chart-5',
    },
    {
        name: 'settings.png',
        gradient: 'bg-linear-to-br from-chart-3 to-chart-1',
    },
];

export const examples: DemoExample[] = [
    {
        name: 'sizes',
        title: 'Sizes',
        render: () => (
            <div className="flex flex-wrap items-center gap-3">
                {(['default', 'sm', 'xs'] as const).map((size) => (
                    <Attachment key={size} size={size}>
                        <AttachmentMedia>
                            <FileSpreadsheetIcon />
                        </AttachmentMedia>
                        <AttachmentContent>
                            <AttachmentTitle>forecast.xlsx</AttachmentTitle>
                            {size !== 'xs' && (
                                <AttachmentDescription>
                                    Spreadsheet, 184 KB
                                </AttachmentDescription>
                            )}
                        </AttachmentContent>
                    </Attachment>
                ))}
            </div>
        ),
    },
    {
        name: 'states',
        title: 'Upload states',
        description:
            'Idle, uploading, processing, failed and done, driven by the state prop.',
        render: () => (
            <div className="grid w-full max-w-sm gap-3">
                <Attachment state="idle" className="w-full">
                    <AttachmentMedia>
                        <FileUpIcon />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>Drop a file here</AttachmentTitle>
                        <AttachmentDescription>
                            PDF, CSV or image up to 20 MB
                        </AttachmentDescription>
                    </AttachmentContent>
                </Attachment>
                <Attachment state="uploading" className="w-full">
                    <AttachmentMedia>
                        <Spinner />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>interview-notes.pdf</AttachmentTitle>
                        <AttachmentDescription>
                            Uploading, 64%
                        </AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions>
                        <AttachmentAction aria-label="Cancel upload">
                            <XIcon />
                        </AttachmentAction>
                    </AttachmentActions>
                </Attachment>
                <Attachment state="processing" className="w-full">
                    <AttachmentMedia>
                        <Spinner />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>customers.csv</AttachmentTitle>
                        <AttachmentDescription>
                            Reading 12,480 rows
                        </AttachmentDescription>
                    </AttachmentContent>
                </Attachment>
                <Attachment state="error" className="w-full">
                    <AttachmentMedia>
                        <TriangleAlertIcon />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>screen-recording.mov</AttachmentTitle>
                        <AttachmentDescription>
                            Larger than the 20 MB limit
                        </AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions>
                        <AttachmentAction aria-label="Retry">
                            <RotateCwIcon />
                        </AttachmentAction>
                        <AttachmentAction aria-label="Remove">
                            <XIcon />
                        </AttachmentAction>
                    </AttachmentActions>
                </Attachment>
                <Attachment className="w-full">
                    <AttachmentMedia>
                        <FileTextIcon />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>contract-signed.pdf</AttachmentTitle>
                        <AttachmentDescription>
                            PDF, 1.1 MB
                        </AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions>
                        <AttachmentAction aria-label="Download">
                            <DownloadIcon />
                        </AttachmentAction>
                    </AttachmentActions>
                </Attachment>
            </div>
        ),
    },
    {
        name: 'gallery',
        title: 'Image gallery',
        description:
            'AttachmentGroup scrolls sideways and fades at the edges. Each image opens through a trigger.',
        render: () => (
            <AttachmentGroup className="max-w-md">
                {screenshots.map((screenshot) => (
                    <Attachment key={screenshot.name} orientation="vertical">
                        <AttachmentMedia variant="image">
                            <img
                                alt=""
                                src={picture}
                                className={screenshot.gradient}
                            />
                        </AttachmentMedia>
                        <AttachmentContent>
                            <AttachmentTitle>{screenshot.name}</AttachmentTitle>
                        </AttachmentContent>
                        <AttachmentActions>
                            <AttachmentAction
                                variant="secondary"
                                aria-label={`Remove ${screenshot.name}`}
                            >
                                <XIcon />
                            </AttachmentAction>
                        </AttachmentActions>
                        <AttachmentTrigger
                            aria-label={`Open ${screenshot.name}`}
                        />
                    </Attachment>
                ))}
            </AttachmentGroup>
        ),
    },
    {
        name: 'message',
        title: 'In a message',
        render: () => (
            <Message align="end" className="max-w-lg">
                <MessageContent>
                    <AttachmentGroup>
                        <Attachment size="sm">
                            <AttachmentMedia>
                                <FileCode2Icon />
                            </AttachmentMedia>
                            <AttachmentContent>
                                <AttachmentTitle>semantic.json</AttachmentTitle>
                                <AttachmentDescription>
                                    JSON, 22 KB
                                </AttachmentDescription>
                            </AttachmentContent>
                            <AttachmentTrigger aria-label="Open semantic.json" />
                        </Attachment>
                        <Attachment size="sm">
                            <AttachmentMedia variant="image">
                                <img
                                    alt=""
                                    src={picture}
                                    className="bg-linear-to-br from-chart-1 to-chart-4"
                                />
                            </AttachmentMedia>
                            <AttachmentContent>
                                <AttachmentTitle>moodboard.png</AttachmentTitle>
                                <AttachmentDescription>
                                    PNG, 840 KB
                                </AttachmentDescription>
                            </AttachmentContent>
                            <AttachmentTrigger aria-label="Open moodboard.png" />
                        </Attachment>
                    </AttachmentGroup>
                    <Bubble align="end">
                        <BubbleContent>
                            Build a preset from this moodboard, starting from
                            our current tokens.
                        </BubbleContent>
                    </Bubble>
                </MessageContent>
            </Message>
        ),
    },
    {
        name: 'composer',
        title: 'In a composer',
        render: () => (
            <div className="grid w-full max-w-lg gap-3 rounded-xl border bg-card p-3 shadow-xs">
                <AttachmentGroup>
                    <Attachment size="xs">
                        <AttachmentMedia>
                            <FileTextIcon />
                        </AttachmentMedia>
                        <AttachmentContent>
                            <AttachmentTitle>brief.md</AttachmentTitle>
                        </AttachmentContent>
                        <AttachmentActions>
                            <AttachmentAction aria-label="Remove brief.md">
                                <XIcon />
                            </AttachmentAction>
                        </AttachmentActions>
                    </Attachment>
                    <Attachment size="xs" state="uploading">
                        <AttachmentMedia>
                            <Spinner />
                        </AttachmentMedia>
                        <AttachmentContent>
                            <AttachmentTitle>logo-variants.zip</AttachmentTitle>
                        </AttachmentContent>
                        <AttachmentActions>
                            <AttachmentAction aria-label="Remove logo-variants.zip">
                                <XIcon />
                            </AttachmentAction>
                        </AttachmentActions>
                    </Attachment>
                </AttachmentGroup>
                <p className="px-1 text-sm">
                    Turn the brief into a landing page outline.
                </p>
                <div className="flex justify-between">
                    <Button size="icon-sm" variant="ghost" aria-label="Attach">
                        <PaperclipIcon />
                    </Button>
                    <Button size="icon-sm" aria-label="Send">
                        <ArrowUpIcon />
                    </Button>
                </div>
            </div>
        ),
    },
];
