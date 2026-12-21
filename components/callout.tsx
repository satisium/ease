import * as React from "react"
import { cn } from "@/lib/utils"

type CalloutType = "info" | "warn" | "success" | "idea"

const STYLES: Record<CalloutType, string> = {
  info: "bg-muted [&_[data-callout-icon]]:text-foreground",
  warn: "bg-muted [&_[data-callout-icon]]:text-foreground",
  success: "bg-muted [&_[data-callout-icon]]:text-foreground",
  idea: "bg-muted [&_[data-callout-icon]]:text-primary",
}

export function Callout({
  type = "info",
  title,
  children,
  className,
}: {
  type?: CalloutType
  title?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      data-type-role="body-sm"
      className={cn(
        "my-6 flex gap-3 rounded-3xl p-5 text-muted-foreground",
        STYLES[type],
        className
      )}
    >
      <div className="min-w-0 flex-1">
        {title && (
          <p
            data-callout-icon
            className="mb-1 font-heading font-bold text-foreground"
          >
            {title}
          </p>
        )}
        <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
          {children}
        </div>
      </div>
    </div>
  )
}
