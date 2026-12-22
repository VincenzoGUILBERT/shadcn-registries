"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-(--checkbox-radius) border border-(--checkbox-border) bg-(--checkbox-background) shadow-(--checkbox-shadow) transition-shadow outline-none group-has-disabled/field:opacity-(--disabled-opacity) group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-(--checkbox-border) after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-focus-ring data-disabled:cursor-not-allowed data-disabled:opacity-(--disabled-opacity) aria-invalid:border-destructive-border aria-invalid:ring-(length:--focus-ring-width) aria-invalid:ring-destructive-ring aria-invalid:aria-checked:border-(--checkbox-border-checked) data-checked:border-(--checkbox-border-checked) data-checked:bg-(--checkbox-background-checked) data-checked:text-(--checkbox-foreground-checked) group-has-[:focus-visible]/field-label:data-checked:border-(--checkbox-border-checked)",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
