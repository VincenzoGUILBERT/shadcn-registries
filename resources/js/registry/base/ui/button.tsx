import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-(--button-radius) border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-(--disabled-opacity) data-disabled:pointer-events-none data-disabled:opacity-(--disabled-opacity) aria-invalid:border-destructive-border aria-invalid:ring-(length:--focus-ring-width) aria-invalid:ring-destructive-ring [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-(--button-default-background) text-(--button-default-foreground) hover:bg-(--button-default-background-hover)",
        outline:
          "border-(--button-outline-border) bg-(--button-outline-background) shadow-(--button-outline-shadow) hover:bg-(--button-outline-background-hover) hover:text-foreground aria-expanded:bg-(--button-outline-background-hover) aria-expanded:text-foreground",
        secondary:
          "bg-(--button-secondary-background) text-(--button-secondary-foreground) hover:bg-(--button-secondary-background-hover) aria-expanded:bg-(--button-secondary-background) aria-expanded:text-(--button-secondary-foreground)",
        ghost:
          "hover:bg-(--button-ghost-background-hover) hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "bg-(--button-destructive-background) text-(--button-destructive-foreground) hover:bg-(--button-destructive-background-hover) focus-visible:border-destructive/40 focus-visible:ring-destructive-ring",
        link: "text-(--button-link-foreground) underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-(--button-radius) has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-(--button-radius-xs) px-2 text-xs in-data-[slot=button-group]:rounded-(--button-radius) has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-(--button-radius-sm) px-2.5 in-data-[slot=button-group]:rounded-(--button-radius) has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-9",
        "icon-xs":
          "size-6 rounded-(--button-radius-xs) in-data-[slot=button-group]:rounded-(--button-radius) [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-(--button-radius-sm) in-data-[slot=button-group]:rounded-(--button-radius)",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
