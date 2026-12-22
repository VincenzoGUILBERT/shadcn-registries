import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva } from 'class-variance-authority';
import { cn } from 'cn';

const buttonVariants = cva(
    'inline-flex rounded-(--button-radius) border-(--button-border) bg-primary px-3 duration-(--duration-fast)',
);

export function Button({ className, ...props }: ButtonPrimitive.Props) {
    return (
        <ButtonPrimitive
            className={cn(buttonVariants(), className)}
            {...props}
        />
    );
}
