"use client"

import * as React from "react"
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useReducedMotion,
} from "motion/react"
import {
  listComponents,
  trackRegistry,
  getPairedTrackId,
  type TrackCategory,
} from "@/core"
import { useEaseStore } from "@/hooks/use-ease-store"
import {
  ArrowDown01Icon,
  CheckmarkCircle02Icon,
  Layers01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import { env } from "@/lib/env"
import {
  SATISIUM_POPOVER_VARIANTS,
  SATISIUM_SPRING_PILL,
  withReducedBlur,
} from "@/lib/motion"

const COMPONENT_CATEGORIES: readonly TrackCategory[] = [
  "Overlays",
  "Controls",
  "Disclosure",
  "Landing",
] as const

export function CompareDock() {
  const shouldReduceMotion = useReducedMotion()
  const globalCompareTarget = useEaseStore((s) => s.globalCompareTarget)
  const trackBindings = useEaseStore((s) => s.trackBindings)
  const setGlobalCompareTarget = useEaseStore((s) => s.setGlobalCompareTarget)
  const playScoped = useEaseStore((s) => s.playScoped)
  const interruptActive = useEaseStore((s) => s.interruptActive)
  const exitCompare = useEaseStore((s) => s.exitCompare)

  const [isComponentMenuOpen, setIsComponentMenuOpen] = React.useState(false)
  const [isChannelMenuOpen, setIsChannelMenuOpen] = React.useState(false)

  const compMenuRef = React.useRef<HTMLDivElement>(null)
  const chanMenuRef = React.useRef<HTMLDivElement>(null)

  // Close menus on outside click or Escape
  React.useEffect(() => {
    if (!isComponentMenuOpen && !isChannelMenuOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (
        compMenuRef.current &&
        !compMenuRef.current.contains(e.target as Node)
      ) {
        setIsComponentMenuOpen(false)
      }
      if (
        chanMenuRef.current &&
        !chanMenuRef.current.contains(e.target as Node)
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
  const currentTrack = React.useMemo(
    () =>
      trackRegistry.get(globalCompareTarget.trackId) ?? trackRegistry.list()[0],
    [globalCompareTarget.trackId]
  )
  const currentChannels = React.useMemo(() => {
    return (
      trackBindings[globalCompareTarget.trackId] ?? currentTrack?.channels ?? []
    )
  }, [trackBindings, globalCompareTarget.trackId, currentTrack])

  const pairedTrackId = React.useMemo(
    () => getPairedTrackId(globalCompareTarget.trackId),
    [globalCompareTarget.trackId]
  )
  const hasPairedPhase = Boolean(
    pairedTrackId && pairedTrackId !== globalCompareTarget.trackId
  )

  const isEntranceActive = currentTrack?.phase === "enter"
  const enterTrackId = isEntranceActive
    ? globalCompareTarget.trackId
    : (pairedTrackId ?? globalCompareTarget.trackId)
  const exitTrackId = !isEntranceActive
    ? globalCompareTarget.trackId
    : (pairedTrackId ?? globalCompareTarget.trackId)

  const currentGroup = React.useMemo(
    () =>
      components.find((c) => c.componentId === currentTrack?.componentId) ??
      components[0],
    [components, currentTrack?.componentId]
  )

  const activeChannelLabel =
    globalCompareTarget.channelId === "all"
      ? "All"
      : (currentChannels.find((c) => c.id === globalCompareTarget.channelId)
          ?.label ?? "All")

  return (
    <div className="mx-auto flex shrink-0 flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-background p-1 select-none">
      {/* 1. Component Picker */}
      <div className="relative" ref={compMenuRef}>
        <button
          type="button"
          onClick={() => {
            setIsComponentMenuOpen((v) => !v)
            setIsChannelMenuOpen(false)
          }}
          aria-label="Select global comparison component"
          aria-expanded={isComponentMenuOpen}
          data-type-role="panel-title"
          className={cn(
            "flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-muted px-2.5 font-medium text-foreground motion-instant hover:bg-secondary",
            "motion-press motion-micro"
          )}
        >
          <span>{currentGroup?.componentLabel ?? "Primitives"}</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className={cn(
              "size-3 text-muted-foreground motion-micro",
              isComponentMenuOpen && "rotate-180"
            )}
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
                const isSelected = currentGroup?.componentId === "primitives"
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
                      aria-label="Select Primitives"
                      onClick={() => {
                        if (firstTrack) {
                          setGlobalCompareTarget({
                            trackId: firstTrack.id,
                            channelId: "all",
                          })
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
                      comp.componentId === currentGroup?.componentId
                    const firstTrack = comp.tracks[0]
                    return (
                      <button
                        key={comp.componentId}
                        type="button"
                        onClick={() => {
                          if (firstTrack) {
                            setGlobalCompareTarget({
                              trackId: firstTrack.id,
                              channelId: "all",
                            })
                          }
                          setIsComponentMenuOpen(false)
                        }}
                        data-type-role="control"
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left motion-instant",
                          isSelected
                            ? "bg-secondary font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                        aria-label={`Select ${comp.componentLabel}`}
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

      {/* 2. In | Out Phase Toggle */}
      {hasPairedPhase && (
        <LayoutGroup id="compare-phase-group">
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
              onClick={() => setGlobalCompareTarget({ trackId: enterTrackId })}
              data-type-role="control"
              className={cn(
                "relative surface-z-raised flex h-6 cursor-pointer items-center rounded-md px-2 motion-instant outline-none",
                isEntranceActive
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isEntranceActive && (
                <motion.div
                  layoutId="compare-phase-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-md bg-background"
                />
              )}
              <span className="relative surface-z-sticky">In</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isEntranceActive}
              aria-label="Exit phase"
              onClick={() => setGlobalCompareTarget({ trackId: exitTrackId })}
              data-type-role="control"
              className={cn(
                "relative surface-z-raised flex h-6 cursor-pointer items-center rounded-md px-2 motion-instant outline-none",
                !isEntranceActive
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {!isEntranceActive && (
                <motion.div
                  layoutId="compare-phase-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-md bg-background"
                />
              )}
              <span className="relative surface-z-sticky">Out</span>
            </button>
          </div>
        </LayoutGroup>
      )}

      {/* 3. Channel Picker Dropdown */}
      <div className="relative" ref={chanMenuRef}>
        <button
          type="button"
          onClick={() => {
            setIsChannelMenuOpen((v) => !v)
            setIsComponentMenuOpen(false)
          }}
          aria-label="Select comparison channel"
          aria-expanded={isChannelMenuOpen}
          data-type-role="control"
          className={cn(
            "flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-muted px-2.5 font-medium text-foreground motion-instant hover:bg-secondary",
            "motion-press motion-micro"
          )}
        >
          <span>{activeChannelLabel}</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className={cn(
              "size-3 text-muted-foreground motion-micro",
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
              className="absolute bottom-full left-0 surface-z-popover mb-2 flex w-48 origin-bottom-left flex-col gap-0.5 rounded-xl bg-popover p-1 surface-drop-xl select-none"
            >
              <span
                data-type-role="nano"
                className="px-2 py-0.5 text-muted-foreground"
              >
                Channels
              </span>
              <button
                type="button"
                onClick={() => {
                  setGlobalCompareTarget({ channelId: "all" })
                  setIsChannelMenuOpen(false)
                }}
                data-type-role="control"
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-left motion-instant",
                  globalCompareTarget.channelId === "all"
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                aria-label="Target all channels"
              >
                <span className="truncate whitespace-nowrap">All Channels</span>
                {globalCompareTarget.channelId === "all" && (
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    className="size-3 shrink-0 text-foreground"
                  />
                )}
              </button>

              {currentChannels.map((ch) => {
                const isSelected = globalCompareTarget.channelId === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setGlobalCompareTarget({ channelId: ch.id })
                      setIsChannelMenuOpen(false)
                    }}
                    data-type-role="control"
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-left motion-instant",
                      isSelected
                        ? "bg-secondary font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                    aria-label={`Target ${ch.label} channel`}
                  >
                    <span className="truncate whitespace-nowrap">
                      {ch.label}
                    </span>
                    {isSelected && (
                      <HugeiconsIcon
                        icon={CheckmarkCircle02Icon}
                        className="size-3 shrink-0 text-foreground"
                      />
                    )}
                  </button>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Divider */}
      <div className="h-4 w-px bg-secondary" />

      {/* 4. Trigger All */}
      <button
        type="button"
        onClick={() => playScoped()}
        title="Trigger all tiles (Space)"
        aria-label="Trigger all compare tiles"
        data-type-role="panel-title"
        className={cn(
          "flex h-7 cursor-pointer items-center rounded-lg bg-secondary px-3 font-medium text-foreground motion-instant hover:bg-primary hover:text-primary-foreground",
          "motion-press motion-micro"
        )}
      >
        <span>Trigger All</span>
      </button>

      {/* 5. Interrupt */}
      <button
        type="button"
        onClick={() => interruptActive()}
        title="Interrupt mid-flight (I)"
        aria-label="Interrupt mid-flight transition"
        data-type-role="control"
        className={cn(
          "flex h-7 cursor-pointer items-center rounded-lg bg-muted px-2.5 font-medium text-foreground motion-instant hover:bg-secondary",
          "motion-press motion-micro"
        )}
      >
        <span>Interrupt</span>
      </button>

      {/* 6. Done */}
      <button
        type="button"
        onClick={() => exitCompare()}
        title="Exit compare mode (Esc)"
        aria-label="Exit compare mode"
        data-type-role="control"
        className={cn(
          "flex h-7 cursor-pointer items-center rounded-lg bg-secondary px-2.5 font-medium text-foreground motion-instant hover:bg-muted",
          "motion-press motion-micro"
        )}
      >
        <span>Done</span>
      </button>
    </div>
  )
}
