"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface ErrorStateProps {
  title?: string
  description?: string
  /** Next.js error boundaries hand you `reset` — pass it straight through. */
  reset?: () => void
  actions?: React.ReactNode
  className?: string
}

export function ErrorState({
  title = "Something went wrong",
  description,
  reset,
  actions,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-2xl bg-muted px-6 py-16 text-center",
        className
      )}
    >
      <div className="flex flex-col gap-1.5">
        <h3 data-type-role="title-sm" className="text-foreground">
          {title}
        </h3>
        {description ? (
          <p
            data-type-role="body-sm"
            className="max-w-md text-balance text-muted-foreground"
          >
            {description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {reset ? (
          <button
            onClick={reset}
            data-type-role="label"
            className="rounded-lg bg-primary px-4 py-2 text-primary-foreground motion-instant hover:bg-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Try again
          </button>
        ) : null}
        {actions}
      </div>
    </div>
  )
}
