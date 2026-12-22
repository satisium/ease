"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  LayoutGroup,
  useReducedMotion,
} from "motion/react"
import {
  ArrowUpRight01Icon,
  Search01Icon,
  Cancel01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { MiniGraph } from "@/components/ui/mini-graph"
import {
  CANONICAL_BEZIER_PRESETS,
  CANONICAL_SPRING_PRESETS,
  isPopularPreset,
} from "@/core/presets/index"
import { type EaseCurve } from "@/core/schema"
import { useEaseStore } from "@/hooks/use-ease-store"
import { trackEvent } from "@/lib/analytics"
import {
  SATISIUM_CARD_POP_VARIANTS,
  SATISIUM_IOS_SHEET_EASE,
  SATISIUM_SPRING_PILL,
  withReducedBlur,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { env } from "@/lib/env"

const TILE_SHORT_NAMES: Record<string, string> = {
  ease: "Default",
  "ease-in-out": "Ease IO",
  "ease-out-quart": "Quart Out",
  "ios-fluid": "Fluid iOS",
  "material-standard": "Material",
  "material-decelerate": "Mat. Decel",
  "material-accelerate": "Mat. Accel",
  "material-emphasized": "Emphasized",
  "power1-in": "Power1 In",
  "power1-out": "Power1 Out",
  "power1-in-out": "Power1 IO",
  "power2-in": "Power2 In",
  "power2-out": "Power2 Out",
  "power2-in-out": "Power2 IO",
  "power3-in": "Power3 In",
  "power3-out": "Power3 Out",
  "power3-in-out": "Power3 IO",
  "power4-in": "Power4 In",
  "power4-out": "Power4 Out",
  "power4-in-out": "Power4 IO",
  "back-in-out": "Back IO",
  "circ-in-out": "Circ IO",
  "expo-in-out": "Expo IO",
  "react-default": "React",
  "snappy-spring": "Snappy",
  "super-bouncy": "Bouncy",
  "rubber-band": "Rubber",
  "soap-bubble": "Bubble",
  "drawer-physics": "Drawer",
  drawer: "Drawer",
  "modal-sheet": "Modal",
  "modal-sheet-exit-swift": "Swift Exit",
  button: "Button",
  toast: "Toast",
  heavy: "Heavy",
  slow: "Slow",
  glitch: "Glitch",
  helium: "Helium",
  "elastic-out": "Elastic",
  "elastic-soft": "El. Soft",
  "elastic-hard": "El. Hard",
  trampoline: "Trampoline",
  underwater: "Underwater",
}

function getTileLabel(id: string, name: string): string {
  return TILE_SHORT_NAMES[id] ?? name
}

const librarySlideVariants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? "100%" : "-100%",
    opacity: 1,
  }),
  center: {
    x: "0%",
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? "-100%" : "100%",
    opacity: 1,
  }),
}

const librarySlideTransition = {
  duration: 0.32,
  ease: SATISIUM_IOS_SHEET_EASE,
} as const

export function CatalogLevel0() {
  const shouldReduceMotion = useReducedMotion()
  const customCurves = useEaseStore((s) => s.customCurves)
  const activeLibraryTab = useEaseStore((s) => s.activeLibraryTab)
  const setActiveLibraryTab = useEaseStore((s) => s.setActiveLibraryTab)
  const selectCurveForFocused = useEaseStore((s) => s.selectCurveForFocused)
  const drillIntoCurve = useEaseStore((s) => s.drillIntoCurve)
  const deleteCurve = useEaseStore((s) => s.deleteCurve)

  const focusedChannel = useEaseStore((s) => s.getFocusedChannel())
  const activeCurveId = focusedChannel?.curve.id

  const [searchQuery, setSearchQuery] = React.useState<string>("")
  const [catalogFilter, setCatalogFilter] = React.useState<"all" | "popular">(
    "all"
  )
  const [slideDirection, setSlideDirection] = React.useState<number>(1)

  const [isGridSliding, setIsGridSliding] = React.useState(false)
  const gridTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (gridTimerRef.current) clearTimeout(gridTimerRef.current)
    }
  }, [])

  const handleGridAnimationStart = React.useCallback(() => {
    setIsGridSliding(true)
    if (gridTimerRef.current) clearTimeout(gridTimerRef.current)
    gridTimerRef.current = setTimeout(() => {
      setIsGridSliding(false)
    }, 400)
  }, [])

  const handleGridAnimationComplete = React.useCallback(() => {
    if (gridTimerRef.current) clearTimeout(gridTimerRef.current)
    setIsGridSliding(false)
  }, [])

  const handleEngineChange = (target: "bezier" | "spring") => {
    if (target === activeLibraryTab) return
    setSlideDirection(target === "spring" ? 1 : -1)
    setActiveLibraryTab(target)
  }

  const handleFilterChange = (target: "all" | "popular") => {
    if (target === catalogFilter) return
    setSlideDirection(target === "popular" ? 1 : -1)
    setCatalogFilter(target)
  }

  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [isScrolledTop, setIsScrolledTop] = React.useState(false)
  const [isScrolledBottom, setIsScrolledBottom] = React.useState(false)

  const checkScroll = React.useCallback(() => {
    if (!scrollRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
    setIsScrolledTop(scrollTop > 0)
    setIsScrolledBottom(Math.ceil(scrollTop + clientHeight) < scrollHeight - 1)
  }, [])

  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    checkScroll()

    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => checkScroll())
    ro.observe(el)
    return () => {
      ro.disconnect()
    }
  }, [checkScroll])

  const groupedSystemPresets = React.useMemo(() => {
    const list =
      activeLibraryTab === "bezier"
        ? CANONICAL_BEZIER_PRESETS
        : CANONICAL_SPRING_PRESETS
    const query = searchQuery.trim().toLowerCase()

    const filtered = list.filter((p) => {
      if (catalogFilter === "popular" && !isPopularPreset(p.id)) {
        return false
      }
      if (!query) return true
      const matchName = p.name.toLowerCase().includes(query)
      const matchDesc = p.description?.toLowerCase().includes(query) ?? false
      const matchUse =
        p.useCases?.some((u) => u.toLowerCase().includes(query)) ?? false
      return matchName || matchDesc || matchUse
    })

    const groupsMap = new Map<string, EaseCurve[]>()
    for (const preset of filtered) {
      const cat = preset.category || "General"
      const existing = groupsMap.get(cat)
      if (existing) {
        existing.push(preset)
      } else {
        groupsMap.set(cat, [preset])
      }
    }

    const groups = Array.from(groupsMap.entries()).map(([label, presets]) => ({
      id: label,
      label,
      presets,
    }))

    return { groups, totalCount: filtered.length }
  }, [activeLibraryTab, searchQuery, catalogFilter])

  const renderLibraryContent = () => {
    if (groupedSystemPresets.totalCount === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <HugeiconsIcon icon={Search01Icon} className="size-4" />
          </div>
          <span
            data-type-role="panel-title"
            className="font-semibold text-foreground"
          >
            No curves found
          </span>
          <p data-type-role="body-xs" className="mt-0.5 text-muted-foreground">
            {searchQuery
              ? `No matches for "${searchQuery}"`
              : "No curves in this view"}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              data-type-role="control"
              className="mt-2.5 cursor-pointer rounded-md bg-secondary px-2.5 py-1 font-medium text-foreground motion-instant hover:bg-muted"
            >
              Clear search
            </button>
          )}
        </div>
      )
    }

    return (
      <div className="flex flex-col gap-3">
        {groupedSystemPresets.groups.map((group) => (
          <div key={group.id} className="flex flex-col gap-1.5">
            {/* Family Section Subhead */}
            <div className="flex items-center px-0.5 pt-1">
              <span
                data-type-role="panel-title"
                className="font-semibold text-muted-foreground"
              >
                {group.label}
              </span>
            </div>

            {/* 3-Column Squircle Grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {group.presets.map((item) => {
                const isActive = activeCurveId === item.id
                return (
                  <div
                    key={item.id}
                    className="group relative flex w-full flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        selectCurveForFocused(item.id)
                        trackEvent("ease_preset_applied", {
                          preset_id: item.id,
                          engine: item.engine,
                        })
                      }}
                      onDoubleClick={() => drillIntoCurve(item.id)}
                      title={`${item.name} · Click to select · Double-click to open slide`}
                      className={cn(
                        "relative flex w-full cursor-pointer flex-col items-center rounded-xl p-0.5 motion-micro",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      {/* Inner Mini Graph Box */}
                      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-background p-1">
                        <MiniGraph
                          mode={activeLibraryTab}
                          bezier={
                            activeLibraryTab === "bezier"
                              ? item.bezier
                              : undefined
                          }
                          spring={
                            activeLibraryTab === "spring"
                              ? item.spring
                              : undefined
                          }
                          className={cn(
                            "h-full w-full stroke-2 motion-instant",
                            isActive
                              ? "stroke-foreground"
                              : "stroke-muted-foreground group-hover:stroke-foreground"
                          )}
                        />
                      </div>

                      {/* Grounded Name Strip */}
                      <div className="flex h-5 w-full items-center justify-center px-1">
                        <span
                          data-type-role="nano"
                          className="truncate font-medium"
                        >
                          {getTileLabel(item.id, item.name)}
                        </span>
                      </div>
                    </button>

                    {/* Quick Inspect Button on Hover */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        drillIntoCurve(item.id)
                      }}
                      aria-label={`Open ${item.name} slide`}
                      title={`Open ${item.name} slide`}
                      className="absolute top-1.5 right-1.5 surface-z-raised flex size-4 cursor-pointer items-center justify-center rounded-sm bg-background text-muted-foreground opacity-0 motion-instant group-hover:opacity-100 hover:text-foreground"
                    >
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-2.5"
                      />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col select-none">
      {/* 1. APEX: CUSTOM CURVES */}
      {customCurves.length > 0 && (
        <div className="mb-1 flex shrink-0 flex-col gap-1.5 pb-3.5">
          <div className="flex items-center justify-between px-0.5">
            <span
              data-type-role="panel-title"
              className="font-semibold text-foreground"
            >
              Custom curves
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <AnimatePresence mode="popLayout" initial={false}>
              {customCurves.map((curve) => {
                const isSelected =
                  activeCurveId === curve.id ||
                  Boolean(curve.variants?.some((v) => v.id === activeCurveId))
                const variantCount = curve.variants?.length ?? 0

                return (
                  <motion.div
                    key={curve.id}
                    layout
                    variants={withReducedBlur(
                      SATISIUM_CARD_POP_VARIANTS,
                      shouldReduceMotion
                    )}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="group relative flex w-full flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => selectCurveForFocused(curve.id)}
                      onDoubleClick={() => drillIntoCurve(curve.id)}
                      title={
                        variantCount > 0
                          ? `${curve.name} · Click to select · Double-click to expand variants`
                          : `${curve.name} · Click to select · Double-click to inspect`
                      }
                      className={cn(
                        "relative flex w-full cursor-pointer flex-col items-center rounded-xl p-0.5 motion-micro",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      {/* Inner Mini Graph Box */}
                      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-background p-1">
                        {variantCount > 0 && (
                          <span
                            data-type-role="nano"
                            className="pointer-events-none absolute top-1 left-1.5 font-semibold text-muted-foreground"
                          >
                            +{variantCount}
                          </span>
                        )}

                        <MiniGraph
                          mode={curve.engine}
                          bezier={curve.bezier}
                          spring={curve.spring}
                          className={cn(
                            "h-full w-full stroke-2 motion-instant",
                            isSelected
                              ? "stroke-foreground"
                              : "stroke-muted-foreground group-hover:stroke-foreground"
                          )}
                        />
                      </div>

                      {/* Grounded Name Strip */}
                      <div className="flex h-5 w-full items-center justify-center px-1">
                        <span
                          data-type-role="nano"
                          className="truncate font-medium"
                        >
                          {getTileLabel(curve.id, curve.name)}
                        </span>
                      </div>
                    </button>

                    {/* Delete Custom Curve on Hover */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteCurve(curve.id)
                      }}
                      aria-label={`Delete ${curve.name}`}
                      title={`Delete ${curve.name}`}
                      className="absolute top-1.5 left-1.5 surface-z-raised flex size-4 cursor-pointer items-center justify-center rounded-sm bg-background text-muted-foreground opacity-0 motion-instant group-hover:opacity-100 hover:text-foreground"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-2.5" />
                    </button>

                    {/* Quick Inspect Button on Hover */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        drillIntoCurve(curve.id)
                      }}
                      aria-label={`Open ${curve.name} studio`}
                      title="Open Ease Studio"
                      className="absolute top-1.5 right-1.5 surface-z-raised flex size-4 cursor-pointer items-center justify-center rounded-sm bg-background text-muted-foreground opacity-0 motion-instant group-hover:opacity-100 hover:text-foreground"
                    >
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-2.5"
                      />
                    </button>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* 2. LIBRARY QUERY CONTROLS (ENGINE SWITCHER + SEARCH + CATEGORY FILTER) */}
      <div className="flex shrink-0 flex-col gap-1.5 pt-0.5">
        {/* Engine Switcher */}
        <LayoutGroup id="catalog-engine-group">
          <div className="flex h-7 w-full shrink-0 items-center rounded-lg bg-muted p-0.5">
            <button
              type="button"
              onClick={() => handleEngineChange("bezier")}
              data-type-role="panel-title"
              className={cn(
                "relative surface-z-raised h-full flex-1 cursor-pointer rounded-md text-center font-medium motion-instant outline-none",
                activeLibraryTab === "bezier"
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {activeLibraryTab === "bezier" && (
                <motion.div
                  layoutId="catalog-engine-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-md bg-background"
                />
              )}
              <span className="relative surface-z-sticky">Bezier</span>
            </button>
            <button
              type="button"
              onClick={() => handleEngineChange("spring")}
              data-type-role="panel-title"
              className={cn(
                "relative surface-z-raised h-full flex-1 cursor-pointer rounded-md text-center font-medium motion-instant outline-none",
                activeLibraryTab === "spring"
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {activeLibraryTab === "spring" && (
                <motion.div
                  layoutId="catalog-engine-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-md bg-background"
                />
              )}
              <span className="relative surface-z-sticky">Spring</span>
            </button>
          </div>
        </LayoutGroup>

        {/* Flush Search Bar */}
        <div className="relative flex h-7 w-full shrink-0 items-center">
          <HugeiconsIcon
            icon={Search01Icon}
            className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Search curves..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-type-role="body-xs"
            className="h-7 w-full rounded-lg bg-muted pr-7 pl-7 text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
            </button>
          )}
        </div>
      </div>

      {/* 3. LIBRARY HEADER + FILTER DOCK */}
      <div className="mt-3 flex h-6 shrink-0 items-center justify-between px-0.5">
        <span
          data-type-role="panel-title"
          className="font-semibold text-foreground"
        >
          Library
        </span>

        {/* All vs Popular Filter Pill */}
        <LayoutGroup id="catalog-filter-group">
          <div
            data-type-role="body-xs"
            className="flex h-5 items-center rounded-md bg-muted p-0.5"
          >
            <button
              type="button"
              onClick={() => handleFilterChange("all")}
              className={cn(
                "relative surface-z-raised cursor-pointer rounded-sm px-1.5 py-0.5 motion-instant outline-none",
                catalogFilter === "all"
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {catalogFilter === "all" && (
                <motion.div
                  layoutId="catalog-filter-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-sm bg-background"
                />
              )}
              <span className="relative surface-z-sticky">All</span>
            </button>
            <button
              type="button"
              onClick={() => handleFilterChange("popular")}
              className={cn(
                "relative surface-z-raised cursor-pointer rounded-sm px-1.5 py-0.5 motion-instant outline-none",
                catalogFilter === "popular"
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {catalogFilter === "popular" && (
                <motion.div
                  layoutId="catalog-filter-pill"
                  transition={SATISIUM_SPRING_PILL}
                  className="absolute inset-0 rounded-sm bg-background"
                />
              )}
              <span className="relative surface-z-sticky">★ Popular</span>
            </button>
          </div>
        </LayoutGroup>
      </div>

      {/* 4. SCROLLABLE LIBRARY GRID WITH PROGRESSIVE BLUR VIGNETTES */}
      <div className="relative mt-1.5 flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Top Progressive Blur Vignette */}
        <div
          aria-hidden="true"
          className={cn(
            "progressive-blur-top pointer-events-none absolute top-0 right-0 left-0 surface-z-sticky h-8 motion-instant motion-micro select-none",
            isScrolledTop ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Scrollable Container (Zero Scrollbar) */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="no-scrollbar min-h-0 flex-1 overflow-y-auto pt-2 pb-4"
        >
          {env.NODE_ENV === "test" ? (
            <div
              key={`${activeLibraryTab}-${catalogFilter}`}
              className="w-full"
            >
              {renderLibraryContent()}
            </div>
          ) : (
            <AnimatePresence
              mode="popLayout"
              initial={false}
              custom={slideDirection}
            >
              <motion.div
                key={`${activeLibraryTab}-${catalogFilter}`}
                custom={slideDirection}
                variants={librarySlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={librarySlideTransition}
                onAnimationStart={handleGridAnimationStart}
                onAnimationComplete={handleGridAnimationComplete}
                className="flex h-full min-h-0 w-full flex-col will-change-transform"
              >
                {renderLibraryContent()}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Active Edge Progressive Blur Vignettes during Grid Slide */}
        {isGridSliding && (
          <>
            <div
              aria-hidden="true"
              className="progressive-blur-left pointer-events-none absolute inset-y-0 left-0 surface-z-sticky w-3 select-none"
            />
            <div
              aria-hidden="true"
              className="progressive-blur-right pointer-events-none absolute inset-y-0 right-0 surface-z-sticky w-3 select-none"
            />
          </>
        )}

        {/* Bottom Progressive Blur Vignette */}
        <div
          aria-hidden="true"
          className={cn(
            "progressive-blur-bottom pointer-events-none absolute right-0 bottom-0 left-0 surface-z-sticky h-8 motion-instant motion-micro select-none",
            isScrolledBottom ? "opacity-100" : "opacity-0"
          )}
        />
      </div>
    </div>
  )
}
