"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

const MIN_THUMB_PX = 36
const IDLE_DELAY_MS = 900

export interface LandingScrollbarProps {
  /** Hide overlay scrollbar cleanly when Box 2 stage is revealed */
  hidden?: boolean
  targetId?: string
  className?: string
}

/**
 * Floating borderless overlay scrollbar calibrated for LandingBox.
 * Updates thumb position & size directly in rAF (zero scroll-frame re-renders),
 * supports drag-scrubbing + track click-to-jump, and uses Satisium semantic tokens.
 */
export function LandingScrollbar({
  hidden = false,
  targetId = "landing-box-root",
  className,
}: LandingScrollbarProps) {
  const prefersReducedMotion = useReducedMotion()
  const trackRef = React.useRef<HTMLDivElement>(null)
  const thumbRef = React.useRef<HTMLDivElement>(null)
  const idleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef = React.useRef<number | null>(null)

  const metricsRef = React.useRef({
    maxScroll: 0,
    trackHeight: 0,
    thumbHeight: MIN_THUMB_PX,
    thumbTop: 0,
  })

  const [hasOverflow, setHasOverflow] = React.useState(false)
  const [isScrolling, setIsScrolling] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)

  const syncThumb = React.useCallback(() => {
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!track || !thumb || typeof window === "undefined") return

    const doc = document.documentElement
    const scrollHeight = doc.scrollHeight
    const viewportHeight = window.innerHeight
    const maxScroll = Math.max(0, scrollHeight - viewportHeight)
    const trackHeight = track.clientHeight

    const overflowing = maxScroll > 4 && trackHeight > 0
    setHasOverflow((prev) => (prev === overflowing ? prev : overflowing))

    if (!overflowing) {
      metricsRef.current = {
        maxScroll: 0,
        trackHeight,
        thumbHeight: MIN_THUMB_PX,
        thumbTop: 0,
      }
      return
    }

    const ratio = viewportHeight / scrollHeight
    const thumbHeight = Math.min(
      trackHeight,
      Math.max(MIN_THUMB_PX, Math.round(trackHeight * ratio))
    )
    const scrollableTrack = Math.max(1, trackHeight - thumbHeight)
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
    const thumbTop = scrollProgress * scrollableTrack

    metricsRef.current = {
      maxScroll,
      trackHeight,
      thumbHeight,
      thumbTop,
    }

    thumb.style.height = `${thumbHeight}px`
    thumb.style.transform = `translate3d(0, ${thumbTop.toFixed(1)}px, 0)`
    track.setAttribute(
      "aria-valuenow",
      String(Math.round(scrollProgress * 100))
    )
  }, [])

  const scheduleSync = React.useCallback(() => {
    if (rafRef.current !== null) return
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null
      syncThumb()
    })
  }, [syncThumb])

  React.useEffect(() => {
    syncThumb()

    const handleScroll = () => {
      scheduleSync()
      setIsScrolling(true)
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
      idleTimerRef.current = setTimeout(() => {
        setIsScrolling(false)
      }, IDLE_DELAY_MS)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", scheduleSync, { passive: true })

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => scheduleSync())
        : null
    ro?.observe(document.documentElement)
    if (document.body) ro?.observe(document.body)

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", scheduleSync)
      ro?.disconnect()
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [syncThumb, scheduleSync])

  const dragStartRef = React.useRef<{
    pointerY: number
    startScrollY: number
  } | null>(null)

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()

    dragStartRef.current = {
      pointerY: e.clientY,
      startScrollY: window.scrollY,
    }
    setIsDragging(true)

    const handleMove = (moveEvent: PointerEvent) => {
      const start = dragStartRef.current
      const { maxScroll, trackHeight, thumbHeight } = metricsRef.current
      const scrollableTrack = trackHeight - thumbHeight
      if (!start || scrollableTrack <= 0 || maxScroll <= 0) return

      const deltaY = moveEvent.clientY - start.pointerY
      const nextScrollY =
        start.startScrollY + (deltaY / scrollableTrack) * maxScroll
      window.scrollTo({
        top: Math.min(maxScroll, Math.max(0, nextScrollY)),
        behavior: "instant",
      })
    }

    const handleUp = () => {
      dragStartRef.current = null
      setIsDragging(false)
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
      window.removeEventListener("pointercancel", handleUp)
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleUp)
    window.addEventListener("pointercancel", handleUp)
  }

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const { maxScroll, trackHeight, thumbHeight } = metricsRef.current
    const scrollableTrack = trackHeight - thumbHeight
    if (scrollableTrack <= 0 || maxScroll <= 0) return

    const clickOffset = e.clientY - rect.top - thumbHeight / 2
    const ratio = Math.min(1, Math.max(0, clickOffset / scrollableTrack))
    window.scrollTo({
      top: ratio * maxScroll,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    })
  }

  const isVisible = hasOverflow && !hidden

  return (
    <div
      ref={trackRef}
      role="scrollbar"
      aria-controls={targetId}
      aria-orientation="vertical"
      aria-label="Page scrollbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      onPointerDown={handleTrackPointerDown}
      className={cn(
        "group/scrollbar fixed top-6 right-2 bottom-6 surface-z-overlay hidden w-3 cursor-pointer justify-end motion-instant select-none sm:right-3 sm:flex",
        isVisible
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0",
        className
      )}
    >
      <div
        ref={thumbRef}
        onPointerDown={handleThumbPointerDown}
        className={cn(
          "w-1.5 origin-right rounded-sm motion-micro will-change-transform",
          isDragging
            ? "scale-x-100 bg-foreground"
            : isScrolling
              ? "scale-x-100 bg-muted-foreground group-hover/scrollbar:bg-foreground"
              : "scale-x-75 bg-border group-hover/scrollbar:scale-x-100 group-hover/scrollbar:bg-muted-foreground"
        )}
      />
    </div>
  )
}
