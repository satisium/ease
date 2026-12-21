"use client"

/**
 * @file components/studio/modes/audition/right-flank/mode-switcher-slab.tsx
 * @description Borderless 3-mode segmented switcher (Preview 1, Customize 2, Compare 3) for the Right Flank.
 *
 * Invariants:
 * - Direct squircle segmented pill strip (rounded-[14px] bg-background p-1 flex items-center select-none shrink-0).
 * - Zero border/border-border, zero shadow-*, zero opacity hacks, zero font-mono (font-sans tabular-nums only).
 * - Smooth spring pill motion via LayoutGroup + layoutId="studio-mode-pill".
 * - Compare tab disables cleanly with tooltip when fewer than 2 curves are staged.
 */

import * as React from "react"
import { LayoutGroup, motion } from "motion/react"
import { useEaseStore } from "@/hooks/use-ease-store"
import { trackEvent } from "@/lib/analytics"
import { SATISIUM_SPRING_PILL } from "@/lib/motion"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export interface ModeSwitcherSlabProps {
  className?: string
}

export function ModeSwitcherSlab({ className }: ModeSwitcherSlabProps) {
  const mode = useEaseStore((s) => s.mode)
  const compareQueue = useEaseStore((s) => s.compareQueue)
  const enterCustomize = useEaseStore((s) => s.enterCustomize)
  const exitCustomize = useEaseStore((s) => s.exitCustomize)
  const enterCompare = useEaseStore((s) => s.enterCompare)
  const exitCompare = useEaseStore((s) => s.exitCompare)

  const canCompare = compareQueue.length >= 2

  const handleSelectMode = (
    targetMode: "preview" | "customize" | "compare"
  ) => {
    if (targetMode === mode) return

    if (targetMode === "preview") {
      if (mode === "customize") exitCustomize()
      if (mode === "compare") exitCompare()
      trackEvent("ease_mode_switched", { to: targetMode })
    } else if (targetMode === "customize") {
      if (mode === "compare") exitCompare()
      enterCustomize()
      trackEvent("ease_mode_switched", { to: targetMode })
    } else if (targetMode === "compare") {
      if (canCompare) {
        if (mode === "customize") exitCustomize()
        enterCompare()
        trackEvent("ease_mode_switched", { to: targetMode })
      }
    }
  }

  return (
    <TooltipProvider delay={150}>
      <div
        role="tablist"
        aria-label="Studio Modes"
        className={cn(
          "flex shrink-0 items-center rounded-2xl bg-background p-1 select-none",
          className
        )}
      >
        <LayoutGroup id="studio-mode-switcher">
          {/* 1. Preview Mode */}
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "preview"}
                  aria-label="Switch to Preview mode"
                  onClick={() => handleSelectMode("preview")}
                  data-type-role="panel-title"
                  className={cn(
                    "relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-xl px-2.5 motion-instant",
                    mode === "preview"
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                />
              }
            >
              {mode === "preview" && (
                <motion.div
                  layoutId="studio-mode-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-xl bg-secondary"
                />
              )}
              <span className="relative z-10">Preview</span>
            </TooltipTrigger>
            <TooltipContent side="top" data-type-role="body-xs">
              <span>Preview (1)</span>
            </TooltipContent>
          </Tooltip>

          {/* 2. Customize Mode */}
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "customize"}
                  aria-label="Switch to Customize mode"
                  onClick={() => handleSelectMode("customize")}
                  data-type-role="panel-title"
                  className={cn(
                    "relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-xl px-2.5 motion-instant",
                    mode === "customize"
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                />
              }
            >
              {mode === "customize" && (
                <motion.div
                  layoutId="studio-mode-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-xl bg-secondary"
                />
              )}
              <span className="relative z-10">Customize</span>
            </TooltipTrigger>
            <TooltipContent side="top" data-type-role="body-xs">
              <span>Customize (2)</span>
            </TooltipContent>
          </Tooltip>

          {/* 3. Compare Mode */}
          {canCompare ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "compare"}
                    aria-label="Switch to Compare mode"
                    onClick={() => handleSelectMode("compare")}
                    data-type-role="panel-title"
                    className={cn(
                      "relative flex h-8 flex-1 cursor-pointer items-center justify-center rounded-xl px-2.5 motion-instant",
                      mode === "compare"
                        ? "font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  />
                }
              >
                {mode === "compare" && (
                  <motion.div
                    layoutId="studio-mode-pill"
                    transition={SATISIUM_SPRING_PILL}
                    className="absolute inset-0 rounded-xl bg-secondary"
                  />
                )}
                <span className="relative z-10">Compare</span>
              </TooltipTrigger>
              <TooltipContent side="top" data-type-role="body-xs">
                <span>Compare (3)</span>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger render={<span className="flex-1" />}>
                <button
                  type="button"
                  role="tab"
                  disabled
                  aria-selected={false}
                  aria-label="Switch to Compare mode (disabled)"
                  data-type-role="panel-title"
                  className="relative flex h-8 w-full cursor-not-allowed items-center justify-center rounded-xl px-2.5 text-muted-foreground select-none"
                >
                  <span>Compare</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" data-type-role="body-xs" className="">
                <span>Stage 2+ curves in Compare Queue to duel (3)</span>
              </TooltipContent>
            </Tooltip>
          )}
        </LayoutGroup>
      </div>
    </TooltipProvider>
  )
}
