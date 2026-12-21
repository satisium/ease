"use client"

/**
 * @file components/studio/modes/customize/customize-telemetry-slab.tsx
 * @description Real-time physical metrics, git diff telemetry, and use-case tags for Customize Mode.
 *
 * Invariants:
 * - Direct card-in-card matching ArchetypeAdvisorSlab outer footprint.
 * - Dynamic analytical telemetry: t95, ts, peak velocity, overshoot, damping ratio, natural frequency.
 * - 100% Duration parity with TimelineConsole via effectiveChannel resolution on primitives:all.
 * - Live Git diff telemetry vs. baseline parent curve with human-readable summary bullets.
 * - Strict Satisium Design Language: 0 borders, 0 shadows, 0 opacity modifiers, stepped background surfaces.
 */

import * as React from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { useEaseStore } from "@/hooks/use-ease-store"
import { computeCurveTelemetry, computeCurveDiff, type EaseCurve } from "@/core"
import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { SATISIUM_EASE_DECEL, SATISIUM_EASE_ACCEL } from "@/lib/motion"

export interface CustomizeTelemetrySlabProps {
  className?: string
}

export function CustomizeTelemetrySlab({
  className,
}: CustomizeTelemetrySlabProps) {
  const shouldReduceMotion = useReducedMotion()
  const draftCurve = useEaseStore((s) => s.draftCurve)
  const getActiveCurve = useEaseStore((s) => s.getActiveCurve)
  const getFocusedChannel = useEaseStore((s) => s.getFocusedChannel)
  const focusedTrackId = useEaseStore((s) => s.focusedTrackId)
  const trackBindings = useEaseStore((s) => s.trackBindings)

  const workingCurve: EaseCurve = draftCurve?.workingCurve ?? getActiveCurve()
  const parentCurve: EaseCurve = draftCurve?.parentCurve ?? workingCurve

  // Resolve effectiveChannel with 100% parity across primitives:all and component tracks
  const effectiveChannel =
    focusedTrackId === "primitives:all"
      ? (trackBindings["primitives:all"]?.[0] ?? getFocusedChannel())
      : getFocusedChannel()

  const durationMs =
    effectiveChannel?.durationMs ?? workingCurve.suggestedDurationMs
  const springMode = effectiveChannel?.springMode ?? "fit"

  const telemetry = React.useMemo(() => {
    return computeCurveTelemetry(workingCurve, durationMs, springMode)
  }, [workingCurve, durationMs, springMode])

  const diff = React.useMemo(() => {
    return computeCurveDiff(workingCurve, parentCurve, durationMs, springMode)
  }, [workingCurve, parentCurve, durationMs, springMode])

  const useCases = React.useMemo(() => {
    const isDynamic =
      Boolean(draftCurve?.isDirty) || workingCurve.engine !== parentCurve.engine

    if (
      !isDynamic &&
      workingCurve.useCases &&
      workingCurve.useCases.length > 0
    ) {
      return workingCurve.useCases
    }

    switch (telemetry.classification) {
      case "Underdamped":
        return ["Toasts & Alerts", "Tactile Pops", "Floating Cards"]
      case "Critically Damped":
        return ["Drawers", "Dialogs", "Layout Shifts"]
      case "Overdamped":
        return ["Ambient Animations", "Background Fades", "Subtle Reveals"]
      case "Decelerating":
        return ["Entrances", "Modals", "Sheets"]
      case "Accelerating":
        return ["Exits", "Dismissals"]
      case "S-Curve":
        return ["Tabs", "Carousels", "Morphs"]
      case "Linear":
        return ["Progress Bars", "Spinners", "Fades"]
      default:
        return ["Spatial UI", "Layout Shifts", "Interactive Widgets"]
    }
  }, [
    draftCurve?.isDirty,
    workingCurve.engine,
    workingCurve.useCases,
    parentCurve.engine,
    telemetry.classification,
  ])

  return (
    <section
      aria-label="Curve Telemetry"
      className={cn(
        "no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl bg-background p-4 select-none",
        className
      )}
    >
      {/* 1. Header: Title + Classification Badge */}
      <div className="flex shrink-0 items-center justify-between">
        <span
          data-type-role="panel-title"
          className="font-semibold text-foreground"
        >
          Curve Telemetry
        </span>
        <span
          data-type-role="control"
          className="rounded-md bg-secondary px-2.5 py-1 font-medium text-muted-foreground"
        >
          {telemetry.classification}
        </span>
      </div>

      {/* 2. Physics Metrics: Unified Borderless 2x2 Grid + Spring Extras */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div className="flex flex-col gap-0.5">
            <span data-type-role="body-xs" className="text-muted-foreground">
              t95 Arrival
            </span>
            <span
              data-type-role="title-md"
              className="font-semibold text-foreground tabular-nums"
            >
              <AnimatedNumber
                value={Math.round(telemetry.timeTo95Ms)}
                suffix="ms"
              />
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span data-type-role="body-xs" className="text-muted-foreground">
              Settle (ts)
            </span>
            <span
              data-type-role="title-md"
              className="font-semibold text-foreground tabular-nums"
            >
              <AnimatedNumber
                value={Math.round(telemetry.settlingTimeMs)}
                suffix="ms"
              />
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span data-type-role="body-xs" className="text-muted-foreground">
              Peak Velocity
            </span>
            <span
              data-type-role="control"
              className="font-medium text-foreground tabular-nums"
            >
              <AnimatedNumber
                value={Number(telemetry.peakVelocity.toFixed(1))}
                format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
                suffix="x"
              />
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span data-type-role="body-xs" className="text-muted-foreground">
              Overshoot
            </span>
            <span
              data-type-role="control"
              className="font-medium text-foreground tabular-nums"
            >
              <AnimatedNumber
                value={Number(telemetry.overshootPercent.toFixed(1))}
                format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
                suffix="%"
              />
            </span>
          </div>
        </div>

        {workingCurve.engine === "spring" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span data-type-role="body-xs" className="text-muted-foreground">
                Damping (ζ)
              </span>
              <span
                data-type-role="control"
                className="font-medium text-foreground tabular-nums"
              >
                {telemetry.dampingRatio !== null ? (
                  <AnimatedNumber
                    value={Number(telemetry.dampingRatio.toFixed(2))}
                    format={{
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }}
                  />
                ) : (
                  "—"
                )}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span data-type-role="body-xs" className="text-muted-foreground">
                Frequency (ωn)
              </span>
              <span
                data-type-role="control"
                className="font-medium text-foreground tabular-nums"
              >
                {telemetry.naturalFrequency !== null ? (
                  <AnimatedNumber
                    value={Math.round(telemetry.naturalFrequency)}
                    suffix=" rad/s"
                  />
                ) : (
                  "—"
                )}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 3. Conditional Git Diff Card (Visible ONLY when draft is dirty) */}
      <AnimatePresence initial={false}>
        {draftCurve?.isDirty && (
          <motion.div
            initial={{
              opacity: 0,
              height: 0,
              filter: shouldReduceMotion ? "blur(0px)" : "blur(2px)",
            }}
            animate={{
              opacity: 1,
              height: "auto",
              filter: "blur(0px)",
              transition: { duration: 0.2, ease: SATISIUM_EASE_DECEL },
            }}
            exit={{
              opacity: 0,
              height: 0,
              filter: shouldReduceMotion ? "blur(0px)" : "blur(2px)",
              transition: { duration: 0.14, ease: SATISIUM_EASE_ACCEL },
            }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1.5 rounded-xl bg-muted p-3">
              <div className="flex items-center justify-between">
                <span
                  data-type-role="panel-title"
                  className="truncate font-semibold text-foreground"
                >
                  Diff vs {parentCurve.name}
                </span>
                <span
                  data-type-role="body-xs"
                  className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-muted-foreground tabular-nums"
                >
                  <AnimatedNumber
                    value={Math.round(diff.t95DeltaMs)}
                    prefix={diff.t95DeltaMs > 0 ? "+" : ""}
                    suffix="ms"
                  />
                </span>
              </div>

              <div className="flex flex-col gap-1">
                {diff.summaryBullets.length > 0 ? (
                  diff.summaryBullets.map((bullet, idx) => (
                    <div
                      key={idx}
                      data-type-role="body-xs"
                      className="text-muted-foreground"
                    >
                      • {bullet}
                    </div>
                  ))
                ) : (
                  <span
                    data-type-role="body-xs"
                    className="text-muted-foreground"
                  >
                    Matches parent baseline
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Best Use Cases */}
      <div className="flex flex-col gap-1 pt-1">
        <span
          data-type-role="panel-title"
          className="font-semibold text-foreground"
        >
          Best Use Cases
        </span>
        <p data-type-role="body-xs" className="text-muted-foreground">
          {useCases.join(" · ")}
        </p>
      </div>
    </section>
  )
}
