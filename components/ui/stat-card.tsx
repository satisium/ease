import * as React from "react"

import { cn } from "@/lib/utils"

export interface StatCardProps {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  trend?: { value: number; label?: string }
  icon?: React.ReactNode
  className?: string
}

export function StatCard({
  label,
  value,
  hint,
  trend,
  icon,
  className,
}: StatCardProps) {
  const isUp = (trend?.value ?? 0) >= 0

  return (
    <div
      className={cn("flex flex-col gap-3 rounded-2xl bg-muted p-6", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <span data-type-role="eyebrow" className="text-muted-foreground">
          {label}
        </span>
        {icon}
      </div>

      <div className="flex items-end gap-2">
        <span data-type-role="title-md" className="text-foreground">
          {value}
        </span>
        {trend ? (
          <span
            data-type-role="caption"
            className={cn(
              "pb-1 font-medium",
              isUp ? "text-primary" : "text-destructive"
            )}
          >
            {isUp ? "↑" : "↓"} {Math.abs(trend.value)}%
            {trend.label ? ` ${trend.label}` : ""}
          </span>
        ) : null}
      </div>

      {hint ? (
        <span data-type-role="caption" className="text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </div>
  )
}
