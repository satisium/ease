"use client"

import * as React from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import {
  computeCurveTelemetry,
  trackRegistry,
  listComponents,
  type CompareItem,
} from "@/core"
import { useEaseStore } from "@/hooks/use-ease-store"
import { HabitatStage } from "@/components/studio/habitats/habitat-stage"
import { CompareTileClockProvider } from "@/hooks/compare-tile-clock-context"
import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import { env } from "@/lib/env"
import {
  SATISIUM_EASE_DECEL,
  SATISIUM_EASE_ACCEL,
  withReducedBlur,
} from "@/lib/motion"

const downwardTilePopoverVariants = {
  initial: { opacity: 0, scale: 0.95, y: -4, filter: "blur(2px)" },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.15, ease: SATISIUM_EASE_DECEL },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -2,
    filter: "blur(2px)",
    transition: { duration: 0.11, ease: SATISIUM_EASE_ACCEL },
  },
} as const

export interface CompareTileProps {
  item: CompareItem
  isFastest?: boolean
}

export function CompareTile({ item, isFastest = false }: CompareTileProps) {
  const shouldReduceMotion = useReducedMotion()
  const globalCompareTarget = useEaseStore((s) => s.globalCompareTarget)
  const trackBindings = useEaseStore((s) => s.trackBindings)
  const setCompareTileOverride = useEaseStore((s) => s.setCompareTileOverride)

  const [isOverrideOpen, setIsOverrideOpen] = React.useState(false)
  const overrideMenuRef = React.useRef<HTMLDivElement>(null)

  // Dismiss override popover on click outside or Escape
  React.useEffect(() => {
    if (!isOverrideOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (
        overrideMenuRef.current &&
        !overrideMenuRef.current.contains(e.target as Node)
      ) {
        setIsOverrideOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOverrideOpen(false)
      }
    }
    window.addEventListener("pointerdown", handlePointerDown)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOverrideOpen])

  // Resolve effective track & channel for metrics & stage
  const effectiveTrackId = item.overrideTrackId ?? globalCompareTarget.trackId
  const track = (trackRegistry.get(effectiveTrackId) ??
    trackRegistry.list()[0])!
  const channels = trackBindings[effectiveTrackId] ?? track.channels
  const targetChannelId =
    item.overrideChannelId ?? globalCompareTarget.channelId

  // Calculate live t95 telemetry
  const durationMs = React.useMemo(() => {
    if (targetChannelId === "all") {
      const d = Math.max(0, ...channels.map((ch) => ch.durationMs + ch.delayMs))
      return d > 0 ? d : 300
    }
    const ch = channels.find((c) => c.id === targetChannelId)
    return ch ? ch.durationMs + ch.delayMs : 300
  }, [channels, targetChannelId])

  const springMode =
    effectiveTrackId === "primitives:all"
      ? "natural"
      : (channels[0]?.springMode ?? "fit")
  const telemetry = React.useMemo(() => {
    return computeCurveTelemetry(item.curve, durationMs, springMode)
  }, [item.curve, durationMs, springMode])

  const t95 = Math.round(telemetry.timeTo95Ms)

  const isOverridden = Boolean(item.overrideTrackId || item.overrideChannelId)
  const overrideLabel = isOverridden
    ? (track.componentLabel ?? track.phaseLabel ?? track.id)
    : "Sync"

  const components = React.useMemo(
    () => listComponents({ includePrimitives: true }),
    []
  )

  return (
    <div className="flex min-h-0 flex-col gap-2 rounded-2xl bg-background p-2.5 select-none">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-0.5">
        {/* Left: Curve name, t95 arrival pill, Fastest pill */}
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            data-type-role="panel-title"
            className="truncate font-semibold text-foreground"
          >
            {item.curve.name}
          </span>
          <span
            data-type-role="control"
            className="rounded-md bg-muted px-2 py-1 font-medium text-muted-foreground tabular-nums"
          >
            {t95}ms
          </span>
          {isFastest && (
            <span
              data-type-role="control"
              className="rounded-md bg-primary px-2 py-1 font-medium text-primary-foreground"
            >
              Fastest
            </span>
          )}
        </div>

        {/* Right: Override popover + Use winner button */}
        <div className="flex shrink-0 items-center gap-1">
          {/* Override Selector */}
          <div className="relative" ref={overrideMenuRef}>
            <button
              type="button"
              onClick={() => setIsOverrideOpen((v) => !v)}
              aria-label={`Override target for ${item.curve.name}`}
              aria-expanded={isOverrideOpen}
              data-type-role="control"
              className={cn(
                "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md bg-muted px-2 font-medium text-muted-foreground motion-instant hover:text-foreground",
                "motion-press motion-micro"
              )}
            >
              <span>{overrideLabel}</span>
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                className={cn(
                  "size-2.5 motion-micro",
                  isOverrideOpen && "rotate-180"
                )}
              />
            </button>

            <AnimatePresence>
              {isOverrideOpen && (
                <motion.div
                  variants={withReducedBlur(
                    downwardTilePopoverVariants,
                    shouldReduceMotion
                  )}
                  initial="initial"
                  animate="animate"
                  exit={env.NODE_ENV === "test" ? undefined : "exit"}
                  className="absolute top-full right-0 surface-z-popover mt-1 flex w-44 origin-top-right flex-col gap-0.5 rounded-xl bg-popover p-1 surface-drop-xl select-none"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCompareTileOverride(item.id, null)
                      setIsOverrideOpen(false)
                    }}
                    data-type-role="control"
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left motion-instant",
                      !isOverridden
                        ? "bg-secondary font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                    aria-label="Sync with global target"
                  >
                    <span>Sync (Global)</span>
                  </button>

                  <div className="my-0.5 h-px bg-muted" />

                  <span
                    data-type-role="nano"
                    className="px-2 py-0.5 text-muted-foreground"
                  >
                    Override Target
                  </span>

                  {components.map((comp) => {
                    const firstTrack = comp.tracks[0]
                    const isSelected = item.overrideTrackId === firstTrack?.id
                    return (
                      <button
                        key={comp.componentId}
                        type="button"
                        onClick={() => {
                          if (firstTrack) {
                            setCompareTileOverride(item.id, {
                              trackId: firstTrack.id,
                              channelId: "all",
                            })
                          }
                          setIsOverrideOpen(false)
                        }}
                        data-type-role="control"
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left motion-instant",
                          isSelected
                            ? "bg-secondary font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                        aria-label={`Override to ${comp.componentLabel}`}
                      >
                        <span>{comp.componentLabel}</span>
                      </button>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Contained Stage Card */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-background contain-paint">
        <CompareTileClockProvider initialTrackId={effectiveTrackId}>
          <HabitatStage compareItemId={item.id} />
        </CompareTileClockProvider>
      </div>
    </div>
  )
}
