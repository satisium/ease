"use client"

import * as React from "react"
import { formatHotkey, isApplePlatform } from "@/lib/hotkeys"
import { cn } from "@/lib/utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      data-type-role="caption"
      className={cn(
        "tactile-sheen-subtle pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm bg-muted px-1 font-medium text-muted-foreground select-none in-data-[slot=tooltip-content]:bg-secondary in-data-[slot=tooltip-content]:text-foreground [&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

function KbdShortcut({
  keys,
  className,
}: {
  keys: string
  className?: string
}) {
  const apple = React.useMemo(() => isApplePlatform(), [])
  return <Kbd className={className}>{formatHotkey(keys, apple)}</Kbd>
}

export { Kbd, KbdGroup, KbdShortcut }
