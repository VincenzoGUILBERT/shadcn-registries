import { REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
import { useState } from 'react';
import type { ComponentProps } from 'react';

import { Button } from '@/registry/base/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/registry/base/ui/card';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '@/registry/base/ui/field';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
} from '@/registry/base/ui/input-otp';
import type { DemoExample } from '@/types/registry';

interface PlaygroundProps {
    pattern?: 'digits' | 'alphanumeric';
    maxLength?: number;
    separator?: boolean;
    disabled?: boolean;
    invalid?: boolean;
}

/** `defaultValue` of input-otp makes React warn: it sets `value` as well. */
function PrefilledOTP({
    defaultValue = '',
    ...props
}: ComponentProps<typeof InputOTP> & { defaultValue?: string }) {
    const [value, setValue] = useState(defaultValue);

    return <InputOTP value={value} onChange={setValue} {...props} />;
}

function slots(from: number, to: number, invalid?: boolean) {
    return Array.from({ length: to - from }, (_, offset) => (
        <InputOTPSlot
            key={from + offset}
            index={from + offset}
            aria-invalid={invalid || undefined}
        />
    ));
}

export default function Demo(props: Record<string, unknown>) {
    const {
        pattern,
        maxLength = 6,
        separator,
        disabled,
        invalid,
    } = props as PlaygroundProps;
    const half = Math.ceil(maxLength / 2);

    return (
        <PrefilledOTP
            key={`${pattern}-${maxLength}`}
            aria-label="Playground code"
            maxLength={maxLength}
            pattern={
                pattern === 'alphanumeric'
                    ? REGEXP_ONLY_DIGITS_AND_CHARS
                    : REGEXP_ONLY_DIGITS
            }
            defaultValue={pattern === 'alphanumeric' ? 'A7K' : '204'}
            disabled={disabled}
            containerClassName="gap-2"
        >
            {separator ? (
                <>
                    <InputOTPGroup>{slots(0, half, invalid)}</InputOTPGroup>
                    <InputOTPSeparator />
                    <InputOTPGroup>
                        {slots(half, maxLength, invalid)}
                    </InputOTPGroup>
                </>
            ) : (
                <InputOTPGroup>{slots(0, maxLength, invalid)}</InputOTPGroup>
            )}
        </PrefilledOTP>
    );
}

function VerifyCard() {
    const [code, setCode] = useState('');
    const complete = code.length === 6;

    return (
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle>Check your inbox</CardTitle>
                <CardDescription>
                    We sent a 6-digit code to ada@example.com.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Field>
                    <FieldLabel htmlFor="input-otp-demo-verify">
                        Verification code
                    </FieldLabel>
                    <InputOTP
                        id="input-otp-demo-verify"
                        maxLength={6}
                        pattern={REGEXP_ONLY_DIGITS}
                        value={code}
                        onChange={setCode}
                        containerClassName="gap-2"
                    >
                        <InputOTPGroup>{slots(0, 3)}</InputOTPGroup>
                        <InputOTPSeparator />
                        <InputOTPGroup>{slots(3, 6)}</InputOTPGroup>
                    </InputOTP>
                    <FieldDescription>
                        The code expires in 10 minutes.
                    </FieldDescription>
                </Field>
            </CardContent>
            <CardFooter className="gap-2">
                <Button disabled={!complete}>Verify</Button>
                <Button variant="ghost">Send a new code</Button>
            </CardFooter>
        </Card>
    );
}

export const examples: DemoExample[] = [
    {
        name: 'layouts',
        title: 'Layouts',
        description: 'One group, two groups, or separate slots.',
        render: () => (
            <div className="flex flex-wrap items-center gap-8">
                <PrefilledOTP
                    aria-label="PIN"
                    maxLength={4}
                    defaultValue="4821"
                >
                    <InputOTPGroup>{slots(0, 4)}</InputOTPGroup>
                </PrefilledOTP>
                <PrefilledOTP
                    aria-label="Code in pairs"
                    maxLength={6}
                    defaultValue="903"
                    containerClassName="gap-3"
                >
                    <InputOTPGroup>{slots(0, 2)}</InputOTPGroup>
                    <InputOTPGroup>{slots(2, 4)}</InputOTPGroup>
                    <InputOTPGroup>{slots(4, 6)}</InputOTPGroup>
                </PrefilledOTP>
            </div>
        ),
    },
    {
        name: 'alphanumeric',
        title: 'Letters and digits',
        render: () => (
            <PrefilledOTP
                aria-label="Invite code"
                maxLength={8}
                pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                defaultValue="FORGE24X"
                containerClassName="gap-2 font-mono uppercase"
            >
                <InputOTPGroup>{slots(0, 4)}</InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>{slots(4, 8)}</InputOTPGroup>
            </PrefilledOTP>
        ),
    },
    {
        name: 'invalid',
        title: 'Invalid',
        description: 'Set aria-invalid on each slot.',
        render: () => (
            <Field data-invalid className="w-fit">
                <FieldLabel htmlFor="input-otp-demo-invalid">
                    Recovery code
                </FieldLabel>
                <PrefilledOTP
                    id="input-otp-demo-invalid"
                    maxLength={6}
                    defaultValue="118204"
                    aria-invalid
                >
                    <InputOTPGroup>{slots(0, 6, true)}</InputOTPGroup>
                </PrefilledOTP>
                <FieldError>This code was already used.</FieldError>
            </Field>
        ),
    },
    {
        name: 'disabled',
        title: 'Disabled',
        render: () => (
            <PrefilledOTP
                aria-label="Expired code"
                maxLength={6}
                defaultValue="775310"
                disabled
            >
                <InputOTPGroup>{slots(0, 6)}</InputOTPGroup>
            </PrefilledOTP>
        ),
    },
    {
        name: 'verification',
        title: 'Verification step',
        description: 'Verify unlocks once all six digits are in.',
        render: () => <VerifyCard />,
    },
];
