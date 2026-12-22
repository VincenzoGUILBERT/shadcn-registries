import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Bar, BarChart, XAxis } from 'recharts';

import { Button } from '@/components/ui/button';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import {
    CodeBlock,
    CodeBlockActions,
    CodeBlockContent,
    CodeBlockCopyButton,
    CodeBlockHeader,
    CodeBlockLine,
    CodeBlockTitle,
} from '@/components/ui/code-block';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';

import './index.css';

const visitors = [
    { month: 'Jan', visitors: 186 },
    { month: 'Feb', visitors: 305 },
    { month: 'Mar', visitors: 237 },
];

function App() {
    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton isActive>
                                    Dashboard
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <div className="grid max-w-2xl gap-6 p-6">
                    <div className="flex gap-2">
                        <SidebarTrigger />
                        <Button>Save changes</Button>
                        <Dialog>
                            <DialogTrigger
                                render={<Button variant="outline" />}
                            >
                                Open dialog
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Invite teammates</DialogTitle>
                                    <DialogDescription>
                                        They will get an email.
                                    </DialogDescription>
                                </DialogHeader>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <CodeBlock>
                        <CodeBlockHeader>
                            <CodeBlockTitle>install.sh</CodeBlockTitle>
                            <CodeBlockActions>
                                <CodeBlockCopyButton value="npx shadcn add @base/button" />
                            </CodeBlockActions>
                        </CodeBlockHeader>
                        <CodeBlockContent>
                            <CodeBlockLine>
                                npx shadcn add @base/button
                            </CodeBlockLine>
                        </CodeBlockContent>
                    </CodeBlock>
                    <ChartContainer
                        config={{
                            visitors: {
                                label: 'Visitors',
                                color: 'var(--chart-1)',
                            },
                        }}
                    >
                        <BarChart data={visitors} accessibilityLayer>
                            <XAxis dataKey="month" />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar
                                dataKey="visitors"
                                fill="var(--color-visitors)"
                                isAnimationActive={false}
                            />
                        </BarChart>
                    </ChartContainer>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
