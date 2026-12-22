import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-(--input-radius) border border-(--input-border) bg-(--input-background) px-2.5 py-1 text-base shadow-(--input-shadow) transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-(--disabled-opacity) aria-invalid:border-destructive-border aria-invalid:ring-(length:--focus-ring-width) aria-invalid:ring-destructive-ring md:text-sm dark:scheme-dark",
        className
      )}
      {...props}
    />
  )
}

export { Input }
