import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-(--textarea-radius) border border-(--textarea-border) bg-(--textarea-background) px-2.5 py-2 text-base shadow-(--textarea-shadow) transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-(--disabled-opacity) aria-invalid:border-destructive-border aria-invalid:ring-(length:--focus-ring-width) aria-invalid:ring-destructive-ring md:text-sm dark:scheme-dark",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
