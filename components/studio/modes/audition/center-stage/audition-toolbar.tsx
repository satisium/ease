"use client"

import * as React from "react"
import {
  ArrowDown01Icon,
  ArrowUpRight01Icon,
  CheckmarkCircle02Icon,
  Layers01Icon,
  RotateLeft01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { env } from "@/lib/env"
import {
  listComponents,
  getPairedTrackId,
  getTrackPlugin,
  trackRegistry,
  type TrackCategory,
  type ChannelBinding,
  type EaseCurve,
  type TransitionTrackPlugin,
} from "@/core"
import { useEaseStore } from "@/hooks/use-ease-store"
import { SATISIUM_POPOVER_VARIANTS, withReducedBlur } from "@/lib/motion"

function areCurvesMathEqual(a: EaseCurve, b: EaseCurve): boolean {
  if (a.engine !== b.engine) return false
  if (a.engine === "spring") {
    return (
      Math.abs(a.spring.stiffness - b.spring.stiffness) < 1e-4 &&
      Math.abs(a.spring.damping - b.spring.damping) < 1e-4 &&
      Math.abs(a.spring.mass - b.spring.mass) < 1e-4
    )
  }
  return (
    Math.abs(a.bezier.p1.x - b.bezier.p1.x) < 1e-4 &&
    Math.abs(a.bezier.p1.y - b.bezier.p1.y) < 1e-4 &&
    Math.abs(a.bezier.p2.x - b.bezier.p2.x) < 1e-4 &&
    Math.abs(a.bezier.p2.y - b.bezier.p2.y) < 1e-4
  )
}

function isChannelModified(
  channel: ChannelBinding,
  defaultChannel: ChannelBinding
): boolean {
  if (channel.durationMs !== defaultChannel.durationMs) return true
  if (channel.delayMs !== defaultChannel.delayMs) return true
  if (channel.springMode !== defaultChannel.springMode) return true
  if (channel.curve.id !== defaultChannel.curve.id) return true
  if (!areCurvesMathEqual(channel.curve, defaultChannel.curve)) return true
  return false
}

const COMPONENT_CATEGORIES: readonly TrackCategory[] = [
  "Overlays",
  "Controls",
  "Disclosure",
  "Landing",
] as const

export function AuditionToolbar() {
  const shouldReduceMotion = useReducedMotion()
  const focusedTrackId = useEaseStore((s) => s.focusedTrackId)
  const focusTrack = useEaseStore((s) => s.focusTrack)
  const focusedChannelId = useEaseStore((s) => s.focusedChannelId)
  const focusChannel = useEaseStore((s) => s.focusChannel)
  const trackBindings = useEaseStore((s) => s.trackBindings)
  const enterCustomize = useEaseStore((s) => s.enterCustomize)
  const resetTrack = useEaseStore((s) => s.resetTrack)

  const [isComponentMenuOpen, setIsComponentMenuOpen] = React.useState(false)
  const [isChannelMenuOpen, setIsChannelMenuOpen] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const channelMenuRef = React.useRef<HTMLDivElement>(null)

  // Close menus on outside click or Escape key
  React.useEffect(() => {
    if (!isComponentMenuOpen && !isChannelMenuOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (
        isComponentMenuOpen &&
        menuRef.current &&
        !menuRef.current.contains(e.target as Node)
      ) {
        setIsComponentMenuOpen(false)
      }
      if (
        isChannelMenuOpen &&
        channelMenuRef.current &&
        !channelMenuRef.current.contains(e.target as Node)
      ) {
        setIsChannelMenuOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsComponentMenuOpen(false)
        setIsChannelMenuOpen(false)
      }
    }
    window.addEventListener("pointerdown", handlePointerDown)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isComponentMenuOpen, isChannelMenuOpen])

  // Track & Channel Resolutions
  const components = React.useMemo(
    () => listComponents({ includePrimitives: true }),
    []
  )

  const categorizedComponents = React.useMemo(() => {
    const list: { category: TrackCategory; items: typeof components }[] = []
    for (const cat of COMPONENT_CATEGORIES) {
      const items = components.filter((c) => c.category === cat)
      if (items.length > 0) {
        list.push({ category: cat, items })
      }
    }
    return list
  }, [components])

  const currentPlugin = React.useMemo(
    () => getTrackPlugin(focusedTrackId) ?? trackRegistry.list()[0],
    [focusedTrackId]
  )
  const currentChannels = React.useMemo(() => {
    return trackBindings[focusedTrackId] ?? currentPlugin?.channels ?? []
  }, [trackBindings, focusedTrackId, currentPlugin])

  const activeChannel = React.useMemo(() => {
    return (
      currentChannels.find((c) => c.id === focusedChannelId) ??
      currentChannels.find((c) => c.property !== "opacity") ??
      currentChannels[0]
    )
  }, [currentChannels, focusedChannelId])

  const channelLabel =
    focusedTrackId === "primitives:all" &&
    (focusedChannelId === "position" || focusedChannelId === "all")
      ? "Position"
      : (activeChannel?.label ?? focusedChannelId)

  const componentDisplayLabel =
    currentPlugin?.componentId === "primitives"
      ? "Primitives"
      : (currentPlugin?.componentLabel ?? "Primitives")

  const pairedTrackId = React.useMemo(
    () => getPairedTrackId(focusedTrackId),
    [focusedTrackId]
  )

  const isTrackModified = React.useMemo(() => {
    if (!currentPlugin) return false
    const checkTrack = (
      trackId: string,
      canonical: TransitionTrackPlugin | undefined
    ) => {
      if (!canonical) return false
      const channels = trackBindings[trackId] ?? canonical.channels
      if (channels.length !== canonical.channels.length) return true
      return channels.some((ch, i) => {
        const defaultCh = canonical.channels[i]
        if (!defaultCh) return true
        return isChannelModified(ch, defaultCh)
      })
    }

    if (checkTrack(focusedTrackId, currentPlugin)) return true
    if (pairedTrackId && pairedTrackId !== focusedTrackId) {
      const pairedPlugin = trackRegistry.get(pairedTrackId)
      if (checkTrack(pairedTrackId, pairedPlugin)) return true
    }
    return false
  }, [currentPlugin, focusedTrackId, pairedTrackId, trackBindings])

  const hasPairedPhase = Boolean(
    pairedTrackId && pairedTrackId !== focusedTrackId
  )
  const enterTrackId =
    currentPlugin?.phase === "enter"
      ? focusedTrackId
      : (pairedTrackId ?? focusedTrackId)
  const exitTrackId =
    currentPlugin?.phase === "exit"
      ? focusedTrackId
      : (pairedTrackId ?? focusedTrackId)
  const isEntranceActive = focusedTrackId === enterTrackId

  return (
    <div className="flex items-center gap-1 rounded-xl bg-background p-1 surface-drop-md select-none">
      {/* 1. Component Picker Popover Trigger */}
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => {
            setIsComponentMenuOpen((v) => !v)
            setIsChannelMenuOpen(false)
          }}
          aria-label="Select interactive component"
          aria-expanded={isComponentMenuOpen}
          data-type-role="control"
          className={cn(
            "flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-muted px-2 font-medium whitespace-nowrap text-foreground motion-instant hover:bg-secondary",
            "motion-press motion-micro"
          )}
        >
          <span>{componentDisplayLabel}</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className={`size-3 text-muted-foreground motion-micro ${
              isComponentMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {isComponentMenuOpen && (
            <motion.div
              variants={withReducedBlur(
                SATISIUM_POPOVER_VARIANTS,
                shouldReduceMotion
              )}
              initial="initial"
              animate="animate"
              exit={env.NODE_ENV === "test" ? undefined : "exit"}
              className="absolute bottom-full left-0 surface-z-popover mb-2 no-scrollbar flex max-h-72 w-48 origin-bottom-left flex-col gap-0.5 overflow-y-auto rounded-xl bg-popover p-1 surface-drop-xl select-none"
            >
              <span className="sr-only">Components</span>
              {/* Featured Lab / Primitives block */}
              {(() => {
                const primComp = components.find(
                  (c) => c.componentId === "primitives"
                )
                if (!primComp) return null
                const isSelected = currentPlugin?.componentId === "primitives"
                const firstTrack = primComp.tracks[0]
                return (
                  <div className="mb-1.5 rounded-lg bg-muted p-1">
                    <div className="flex items-center justify-between px-2 pt-0.5 pb-1">
                      <span
                        data-type-role="control"
                        className="font-medium text-muted-foreground"
                      >
                        Lab
                      </span>
                      <span
                        data-type-role="control"
                        className="rounded-sm bg-background px-1.5 py-0.5 font-medium text-muted-foreground"
                      >
                        Default
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label="Primitives"
                      onClick={() => {
                        if (firstTrack) {
                          focusTrack(firstTrack.id)
                        }
                        setIsComponentMenuOpen(false)
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left motion-instant",
                        isSelected
                          ? "bg-background text-foreground"
                          : "text-foreground hover:bg-background"
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        <HugeiconsIcon
                          icon={Layers01Icon}
                          className="size-3.5 shrink-0 text-foreground"
                        />
                        <span
                          data-type-role="panel-title"
                          className="font-semibold"
                        >
                          Primitives
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          data-type-role="control"
                          className="rounded-sm bg-background px-1.5 py-0.5 font-medium text-muted-foreground"
                        >
                          4-in-1
                        </span>
                        {isSelected && (
                          <HugeiconsIcon
                            icon={CheckmarkCircle02Icon}
                            className="size-3 text-foreground"
                          />
                        )}
                      </div>
                    </button>
                  </div>
                )
              })()}

              {categorizedComponents.map((group) => (
                <div key={group.category} className="flex flex-col gap-0.5">
                  <div
                    data-type-role="control"
                    className="px-2 pt-1.5 pb-0.5 font-medium text-muted-foreground"
                  >
                    {group.category}
                  </div>
                  {group.items.map((comp) => {
                    const isSelected =
                      comp.componentId === currentPlugin?.componentId
                    const firstTrack = comp.tracks[0]
                    return (
                      <button
                        key={comp.componentId}
                        type="button"
                        onClick={() => {
                          if (firstTrack) {
                            focusTrack(firstTrack.id)
                          }
                          setIsComponentMenuOpen(false)
                        }}
                        data-type-role="control"
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left motion-instant",
                          isSelected
                            ? "bg-secondary font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                        aria-label={comp.componentLabel}
                      >
                        <span>{comp.componentLabel}</span>
                        {isSelected && (
                          <HugeiconsIcon
                            icon={CheckmarkCircle02Icon}
                            className="size-3 text-foreground"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Semantic Phase Switcher (Entrance | Exit) */}
      {hasPairedPhase && (
        <div
          role="tablist"
          aria-label="Kinetic phase selection"
          className="flex items-center rounded-lg bg-muted p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isEntranceActive}
            aria-label="Entrance phase"
            onClick={() => focusTrack(enterTrackId)}
            data-type-role="control"
            className={cn(
              "flex h-6 cursor-pointer items-center rounded-md px-2 whitespace-nowrap motion-instant",
              isEntranceActive
                ? "bg-background font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Entrance
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isEntranceActive}
            aria-label="Exit phase"
            onClick={() => focusTrack(exitTrackId)}
            data-type-role="control"
            className={cn(
              "flex h-6 cursor-pointer items-center rounded-md px-2 whitespace-nowrap motion-instant",
              !isEntranceActive
                ? "bg-background font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Exit
          </button>
        </div>
      )}

      {/* 3. Unified Channel Dropdown */}
      <div className="relative" ref={channelMenuRef}>
        <button
          type="button"
          onClick={() => {
            setIsChannelMenuOpen((v) => !v)
            setIsComponentMenuOpen(false)
          }}
          aria-label="Select kinetic channel"
          aria-expanded={isChannelMenuOpen}
          data-type-role="control"
          className={cn(
            "flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-muted px-2 font-medium whitespace-nowrap text-foreground motion-instant hover:bg-secondary",
            "motion-press motion-micro"
          )}
        >
          <span>{channelLabel}</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className={cn(
              "size-3.5 text-muted-foreground motion-micro",
              isChannelMenuOpen && "rotate-180"
            )}
          />
        </button>

        <AnimatePresence>
          {isChannelMenuOpen && (
            <motion.div
              variants={withReducedBlur(
                SATISIUM_POPOVER_VARIANTS,
                shouldReduceMotion
              )}
              initial="initial"
              animate="animate"
              exit={env.NODE_ENV === "test" ? undefined : "exit"}
              className="absolute bottom-full left-0 surface-z-popover mb-2 flex w-72 origin-bottom-left flex-col gap-0.5 rounded-xl bg-popover p-1.5 surface-drop-xl select-none"
            >
              <span
                data-type-role="nano"
                className="px-2 py-1 font-semibold text-muted-foreground"
              >
                Channels
              </span>
              {currentChannels.map((ch) => {
                const isSelected = ch.id === focusedChannelId
                const displayLabel =
                  focusedTrackId === "primitives:all" && ch.id === "position"
                    ? "Position"
                    : ch.label
                return (
                  <button
                    key={ch.id}
                    type="button"
                    aria-label={`${displayLabel} channel`}
                    onClick={() => {
                      focusChannel(ch.id)
                      setIsChannelMenuOpen(false)
                    }}
                    data-type-role="control"
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left motion-instant",
                      isSelected
                        ? "bg-secondary font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span className="shrink-0 whitespace-nowrap">
                      {displayLabel}
                    </span>
                    <span
                      data-type-role="body-xs"
                      className="min-w-0 truncate text-right whitespace-nowrap text-muted-foreground tabular-nums"
                    >
                      {ch.curve.name} · {ch.durationMs}ms
                    </span>
                  </button>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Reset Component to Defaults */}
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={() => resetTrack(focusedTrackId)}
              disabled={!isTrackModified}
              aria-label="Reset component to default curves"
              className={cn(
                "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-muted text-muted-foreground motion-instant outline-none hover:bg-secondary hover:text-foreground",
                !isTrackModified &&
                  "cursor-not-allowed opacity-40 hover:bg-muted hover:text-muted-foreground"
              )}
            />
          }
        >
          <HugeiconsIcon icon={RotateLeft01Icon} className="size-3.5" />
        </TooltipTrigger>
        <TooltipContent side="top" data-type-role="body-xs" className="">
          <span>
            {isTrackModified
              ? "Reset component to default curves"
              : "Default curves active"}
          </span>
        </TooltipContent>
      </Tooltip>

      {/* 5. Customize (Tune) Squircle */}
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={enterCustomize}
              aria-label="Customize curve"
              className={cn(
                "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-secondary text-foreground motion-instant hover:bg-muted",
                "motion-press motion-micro"
              )}
            />
          }
        >
          <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" />
        </TooltipTrigger>
        <TooltipContent
          side="top"
          data-type-role="body-xs"
          className="flex items-center gap-1.5"
        >
          <span>Customize curve in Canvas</span>
          <kbd
            data-type-role="body-xs"
            className="rounded bg-muted px-1 py-0.5 text-muted-foreground"
          >
            2
          </kbd>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
