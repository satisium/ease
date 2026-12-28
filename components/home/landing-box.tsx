"use client"

import * as React from "react"
import { motion } from "motion/react"
import { motionCurves } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { DeckBox2Variant1 } from "@/components/home/footer/deck-box-2"
import { LandingScrollbar } from "@/components/home/landing-scrollbar"
import { useHotkey } from "@/hooks/use-hotkey"

export interface LandingBoxProps extends React.ComponentProps<"div"> {
  className?: string
  children?: React.ReactNode
  /**
   * @deprecated Use the `<LandingBoxFooter>` compound component instead of the `footer` prop.
   */
  footer?: React.ReactNode
  /**
   * @deprecated Use `className` on `<LandingBoxContent>` instead.
   */
  contentClassName?: string
}

export interface LandingBoxContentProps extends React.ComponentProps<"main"> {
  className?: string
  children?: React.ReactNode
}

/**
 * ============================================================================
 * LANDING BOX CONTENT: Standard Marketing Stage Container
 * - Uses semantic <main> element for document accessibility.
 * - Standard responsive padding: p-6 sm:p-10.
 * ============================================================================
 */
export function LandingBoxContent({
  className,
  children,
  ...props
}: LandingBoxContentProps) {
  return (
    <main
      className={cn("w-full flex-1 px-3.5 py-6 sm:p-8 md:p-10", className)}
      {...props}
    >
      {children}
    </main>
  )
}

export interface LandingBoxFooterProps extends React.ComponentProps<"div"> {
  className?: string
  children?: React.ReactNode
}

/**
 * ============================================================================
 * LANDING BOX FOOTER: Full-Bleed Terminal Anchor
 * - Anchors to the bottom of the sliding monolith with zero forced insets.
 * ============================================================================
 */
export function LandingBoxFooter({
  className,
  children,
  ...props
}: LandingBoxFooterProps) {
  return (
    <div className={cn("w-full shrink-0", className)} {...props}>
      {children}
    </div>
  )
}

/**
 * Cinematic Filmic Easing Curve from design tokens:
 * Zero initial jerk from rest, majestic acceleration with momentum,
 * and feather-soft asymptotic deceleration.
 */
const CINEMATIC_EASE = motionCurves.cinematic

export function LandingBox({
  className,
  children,
  footer,
  ...props
}: LandingBoxProps) {
  const wordmarkRef = React.useRef<HTMLDivElement>(null)
  const [windowHeight, setWindowHeight] = React.useState(900)
  const [isMobile, setIsMobile] = React.useState(false)
  const [isRevealed, setIsRevealed] = React.useState(false)
  const [isSettled, setIsSettled] = React.useState(true)

  // Track window dimensions for the 85% reveal distance
  React.useEffect(() => {
    const onResize = () => {
      setWindowHeight(window.innerHeight)
      setIsMobile(window.innerWidth < 640)
    }
    onResize()
    window.addEventListener("resize", onResize, { passive: true })
    return () => window.removeEventListener("resize", onResize)
  }, [])

  // Reveal distance calibrated:
  // On mobile (< 640px), slide Box 1 up almost entirely (leaving only ~48px handle lip at top),
  // maximizing visible vertical real estate for Box 2 and eliminating top clipping.
  // On desktop, reveal ~85% of the viewport (unveiling deck + wordmark).
  const revealDistance = isMobile
    ? Math.max(windowHeight - 48, Math.round(windowHeight * 0.92))
    : Math.round(windowHeight * 0.85)

  // Lock body scroll while revealed so user can explore Box 2 without background fighting
  React.useEffect(() => {
    if (isRevealed) {
      const originalOverflow = document.body.style.overflow
      document.body.style.overflow = "hidden"
      return () => {
        document.body.style.overflow = originalOverflow
      }
    }
  }, [isRevealed])

  // Suppress scrollbar on the landing page while preserving fluid touch/wheel/keyboard scrolling
  React.useEffect(() => {
    document.documentElement.classList.add("no-scrollbar")
    document.body.classList.add("no-scrollbar")
    return () => {
      document.documentElement.classList.remove("no-scrollbar")
      document.body.classList.remove("no-scrollbar")
    }
  }, [])

  // Bind Escape hotkey to cleanly dismiss reveal
  useHotkey(
    "escape",
    () => {
      if (isRevealed) {
        setIsSettled(false)
        setIsRevealed(false)
      }
    },
    { enabled: isRevealed }
  )

  // Calibrate duration: cinematic curve on open, silky weighted descent on close
  const duration = isRevealed
    ? isMobile
      ? 0.95
      : 1.15
    : isMobile
      ? 0.75
      : 0.85

  // Wordmark rest-settle and atmospheric bloom state (plays once per session)
  const [hasRevealedOnce, setHasRevealedOnce] = React.useState(false)
  const [isBloomed, setIsBloomed] = React.useState(false)

  // Bloom smoothly only AFTER the wordmark has completely settled at rest on first reveal
  React.useEffect(() => {
    if (hasRevealedOnce || !isRevealed) {
      return
    }
    const timer = setTimeout(() => {
      setIsBloomed(true)
      setHasRevealedOnce(true)
    }, duration * 1000)
    return () => {
      clearTimeout(timer)
    }
  }, [isRevealed, hasRevealedOnce, duration])

  const toggleReveal = () => {
    setIsSettled(false)
    setIsRevealed((prev) => !prev)
  }

  return (
    <div
      id="landing-box-root"
      className={cn(
        "relative min-h-screen w-full bg-muted p-1 selection:bg-primary selection:text-primary-foreground sm:p-2",
        className
      )}
      {...props}
    >
      <LandingScrollbar hidden={isRevealed} />

      {/* ============================================================== */}
      {/* BOX 2: THE SATISIUM STAGE (Layer 0: Stationary Bedrock Behind)  */}
      {/* ============================================================== */}
      <div
        aria-hidden={!isRevealed}
        className={cn(
          "fixed inset-1 z-0 flex transform-gpu flex-col justify-between overflow-hidden rounded-3xl bg-secondary text-foreground motion-micro select-none sm:inset-2",
          isRevealed
            ? "pointer-events-auto opacity-100"
            : isSettled
              ? "pointer-events-none opacity-0"
              : "pointer-events-none opacity-100"
        )}
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        {/* DIRECTORY DECK: Sits in the upper/middle portion of Box 2 above the wordmark */}
        <div className="no-scrollbar flex w-full flex-1 flex-col justify-start overflow-y-auto bg-transparent px-5 pt-16 pb-6 sm:justify-center sm:px-10 sm:pt-8 sm:pb-4 md:px-14">
          <DeckBox2Variant1 className="w-full bg-transparent px-0 sm:px-0 md:px-0 lg:px-0 xl:px-0" />
        </div>

        {/* Exact Wordmark with Option 2 Balanced Blur: sharp upper 50%, atmospheric base 50% */}
        <div
          ref={wordmarkRef}
          className="relative w-full shrink-0 px-5 pb-1 sm:px-10 sm:pb-2.5 md:px-14"
        >
          <motion.div
            initial={{ y: "24%", opacity: 0.4 }}
            animate={{
              y: isRevealed || hasRevealedOnce ? "0%" : "24%",
              opacity: isRevealed || hasRevealedOnce ? 1 : 0.4,
            }}
            transition={{
              ease: CINEMATIC_EASE,
              duration: hasRevealedOnce ? 0 : duration,
              delay: hasRevealedOnce ? 0 : isRevealed ? 0.04 : 0,
            }}
            className="relative w-full origin-bottom transform-gpu will-change-transform"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {/* Core crisp wordmark + progressive lower-half optical defocus (ink composited over bg-secondary before blurring so light mode matches dark mode with zero dark halo or double-exposure seam) */}
            <div
              data-bloomed={isBloomed ? "true" : "false"}
              className="wordmark-bloom relative w-full select-none"
            >
              {/* Layer 1: Razor-sharp base wordmark (top stays 100% crisp) */}
              <svg
                viewBox="0 0 1000 135"
                className="block h-auto w-full select-none"
                preserveAspectRatio="none"
                aria-label="SATISIUM"
              >
                <text
                  x="0"
                  y="118"
                  textLength="1000"
                  lengthAdjust="spacingAndGlyphs"
                  className="fill-foreground font-bold"
                  style={{
                    // type-engine-ignore: SVG monumental wordmark geometry
                    fontFamily: "var(--font-brand), sans-serif",
                    // type-engine-ignore: SVG monumental wordmark geometry
                    fontSize: "148px",
                  }}
                >
                  SATISIUM
                </text>
              </svg>

              {/* Layer 2 & 3: Opaque bg-secondary + glyph optical lens defocus masked onto bottom ~50% only */}
              {[
                {
                  blurVar: "var(--wordmark-blur-1)",
                  mask: "linear-gradient(to bottom, transparent 42%, black 62%, black 100%)",
                },
                {
                  blurVar: "var(--wordmark-blur-2)",
                  mask: "linear-gradient(to bottom, transparent 58%, black 80%, black 100%)",
                },
              ].map((layer) => (
                <div
                  key={layer.blurVar}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 -right-4 -bottom-5 -left-4"
                  style={{
                    maskImage: layer.mask,
                    WebkitMaskImage: layer.mask,
                  }}
                >
                  <div
                    className="bg-secondary px-4 pb-5"
                    style={{ filter: `blur(${layer.blurVar})` }}
                  >
                    <svg
                      viewBox="0 0 1000 135"
                      className="block h-auto w-full overflow-visible select-none"
                      preserveAspectRatio="none"
                    >
                      <text
                        x="0"
                        y="118"
                        textLength="1000"
                        lengthAdjust="spacingAndGlyphs"
                        className="fill-foreground font-bold"
                        style={{
                          // type-engine-ignore: SVG monumental wordmark geometry
                          fontFamily: "var(--font-brand), sans-serif",
                          // type-engine-ignore: SVG monumental wordmark geometry
                          fontSize: "148px",
                        }}
                      >
                        SATISIUM
                      </text>
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* BOX 1: THE PRODUCT MONOLITH (Kinetic Sliding Stage)             */}
      {/* When at rest: transform is strictly "none" to guarantee        */}
      {/* 100% native sticky scrolling on DescriptionScrub and FAQ.      */}
      {/* ============================================================== */}
      <motion.div
        animate={{ y: isRevealed ? -revealDistance : 0 }}
        transition={{
          ease: CINEMATIC_EASE,
          duration,
        }}
        onAnimationStart={() => {
          setIsSettled(false)
        }}
        onAnimationComplete={() => {
          if (!isRevealed) {
            setIsSettled(true)
          }
        }}
        className="relative surface-z-raised flex min-h-dvh w-full transform-gpu flex-col justify-between rounded-3xl bg-background text-foreground will-change-transform"
        style={{
          transform: isSettled && !isRevealed ? "none" : undefined,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <div className="flex w-full flex-1 flex-col">
          {children}

          {/* Deprecated backward-compatible fallback if legacy footer prop is provided */}
          {footer && <LandingBoxFooter>{footer}</LandingBoxFooter>}
        </div>

        {/* ============================================================ */}
        {/* ARCHITECTURAL FOLDED INDEX TAB: Folded upward from bottom     */}
        {/* Sleek folded tab hugging 'A tool by Satisium' with clean   */}
        {/* letter-spacing, drop-shadow-2xl, and micro-hover height.      */}
        {/* ============================================================ */}
        <button
          type="button"
          role="button"
          aria-label={
            isRevealed
              ? "Close Satisium Stage"
              : "Reveal Satisium Stage — A tool by Satisium"
          }
          aria-expanded={isRevealed}
          onClick={toggleReveal}
          className={cn(
            "group absolute right-6 bottom-0 surface-z-sticky inline-flex h-7 w-fit cursor-pointer items-center justify-center sm:right-10 sm:h-8 md:right-14",
            "rounded-t-xl px-3 py-1 text-brand-foreground select-none sm:px-3.5 sm:py-1.5",
            "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none"
          )}
        >
          <span
            aria-hidden="true"
            style={{
              boxShadow: "var(--surface-shadow-fold)",
            }}
            className={cn(
              "tactile-sheen pointer-events-none absolute inset-0 origin-bottom rounded-t-xl bg-brand motion-micro",
              // surface-engine-ignore: intentional folded tab shadow paired with hover:brightness-110
              "drop-shadow-2xl group-hover:scale-y-115 group-hover:brightness-110"
            )}
          />
          <span
            data-type-role="caption"
            className="relative surface-z-raised text-brand-foreground motion-micro group-hover:-translate-y-0.5"
          >
            <span className="font-normal">A tool by </span>
            <span className="font-bold">Satisium</span>
          </span>
        </button>
      </motion.div>
    </div>
  )
}
