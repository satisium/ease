"use client"

import * as React from "react"
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { useCopy } from "@/hooks/use-copy"
import { cn } from "@/lib/utils"

export function PromptBlock({
  title = "Prompt",
  prompt,
  className,
}: {
  title?: string
  prompt: string
  className?: string
}) {
  const { copied, copy } = useCopy()

  return (
    <div className={cn("mt-6 overflow-hidden rounded-2xl bg-muted", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
        <span
          data-type-role="eyebrow"
          className="font-bold text-muted-foreground"
        >
          {title}
        </span>
        <button
          onClick={() => copy(prompt)}
          aria-label="Copy prompt"
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <HugeiconsIcon
            icon={copied ? Tick02Icon : Copy01Icon}
            className="size-3.5"
          />
        </button>
      </div>
      <pre
        data-type-role="mono-sm"
        className="overflow-x-auto p-4 whitespace-pre-wrap text-foreground"
      >
        {prompt}
      </pre>
    </div>
  )
}
