"use client"

/**
 * @file components/studio/modes/audition/right-flank/export-slab.tsx
 * @description Unified System Utility Row for the Right Flank: Kinetic code export + Color theme switcher.
 *
 * Invariants:
 * - Standalone full-width squircle utility row (flex items-center gap-2).
 * - Export button: flex-1 rounded-2xl bg-background h-10 min-w-0.
 * - Theme toggle: size-10 rounded-2xl bg-background shrink-0.
 * - Zero border/border-border, zero shadow-*, zero font-mono (font-sans text-[10px] for kbd).
 */

import * as React from "react"
import { useTheme } from "next-themes"
import { Sun02Icon, Moon02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import { useEaseStore } from "@/hooks/use-ease-store"
import { useMounted } from "@/hooks/use-mounted"
import { switchThemeWithTransition } from "@/lib/theme-transition"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export interface ExportSlabProps {
  className?: string
}

export function ExportSlab({ className }: ExportSlabProps) {
  const setExportOpen = useEaseStore((s) => s.setExportOpen)
  const { theme, resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()

  const toggleTheme = (e: React.MouseEvent) => {
    const currentTheme = resolvedTheme ?? theme
    const newTheme = currentTheme === "dark" ? "light" : "dark"
    switchThemeWithTransition(setTheme, newTheme, e, "fade")
  }

  const isDark = mounted && (resolvedTheme ?? theme) === "dark"

  return (
    <div
      className={cn(
        "flex w-full shrink-0 items-center gap-2 select-none",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setExportOpen(true)}
        aria-label="Export kinetic curve code"
        data-type-role="panel-title"
        className={cn(
          "flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-between rounded-2xl bg-background px-3 font-medium text-foreground motion-instant hover:bg-secondary active:scale-[0.99]",
          "motion-press motion-micro"
        )}
      >
        <span>Export</span>
        <kbd
          data-type-role="control"
          className="rounded-md bg-muted px-2 py-1 font-medium text-muted-foreground"
        >
          ⌘E
        </kbd>
      </button>

      <TooltipProvider delay={150}>
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Color Theme"
                className={cn(
                  "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-background text-muted-foreground motion-instant hover:bg-secondary hover:text-foreground active:scale-[0.97]",
                  "motion-press motion-micro"
                )}
              />
            }
          >
            <HugeiconsIcon
              icon={isDark ? Sun02Icon : Moon02Icon}
              className="size-4"
            />
          </TooltipTrigger>
          <TooltipContent side="top" data-type-role="body-xs" className="">
            <span>Theme: {isDark ? "Dark" : "Light"} (Click to toggle)</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}
