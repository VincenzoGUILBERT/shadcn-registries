import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "cn"

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-(--separator-background) data-horizontal:h-(--separator-size) data-horizontal:w-full data-vertical:w-(--separator-size) data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
