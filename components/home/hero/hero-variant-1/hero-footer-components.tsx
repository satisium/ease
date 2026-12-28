"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon, Copy01Icon } from "@hugeicons/core-free-icons"
import { SiGithub } from "@icons-pack/react-simple-icons"
import { motion } from "motion/react"

import { useCopy } from "@/hooks/use-copy"
import { logger } from "@/lib/logger"
import { REPO } from "@/lib/social-links"
import { cn } from "@/lib/utils"

// ==========================================
// DATA HOOK: Realtime GitHub Stars + 15m TTL Cache (Zero-Key Safe)
// Prevents unauthenticated 60 req/hr 403 rate-limit flicker across reloads.
// ==========================================
const STAR_CACHE_TTL_MS = 15 * 60 * 1000
const inFlightStars = new Map<string, Promise<string | null>>()

function readCachedStars(
  repo: string
): { value: string; fresh: boolean } | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(`satisium_gh_stars_v1_${repo}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { value?: unknown; ts?: unknown }
    if (typeof parsed.value === "string" && typeof parsed.ts === "number") {
      return {
        value: parsed.value,
        fresh: Date.now() - parsed.ts < STAR_CACHE_TTL_MS,
      }
    }
  } catch {}
  return null
}

function writeCachedStars(repo: string, value: string) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(
      `satisium_gh_stars_v1_${repo}`,
      JSON.stringify({ value, ts: Date.now() })
    )
  } catch {}
}

function fetchStarsOnce(repo: string): Promise<string | null> {
  const existing = inFlightStars.get(repo)
  if (existing) return existing

  const promise = (async () => {
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: { Accept: "application/vnd.github.v3+json" },
      })
      if (!res.ok) return null
      const data = (await res.json()) as { stargazers_count?: unknown }
      if (
        typeof data?.stargazers_count === "number" &&
        Number.isFinite(data.stargazers_count) &&
        data.stargazers_count >= 0
      ) {
        const formatted = Intl.NumberFormat("en-US", {
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(data.stargazers_count)
        writeCachedStars(repo, formatted)
        return formatted
      }
      return null
    } catch (error) {
      logger.error("Failed to fetch GitHub stars", error)
      return null
    } finally {
      inFlightStars.delete(repo)
    }
  })()

  inFlightStars.set(repo, promise)
  return promise
}

export function useGithubStars(repo: string = REPO) {
  const [stars, setStars] = React.useState<string>("Star")

  React.useEffect(() => {
    let isMounted = true

    const sync = async () => {
      const cached = readCachedStars(repo)
      if (cached && isMounted) {
        setStars(cached.value)
        if (cached.fresh) return
      }

      const live = await fetchStarsOnce(repo)
      if (!isMounted) return
      if (live) {
        setStars(live)
      } else if (!cached) {
        setStars("Star")
      }
    }

    void sync()

    return () => {
      isMounted = false
    }
  }, [repo])

  return stars
}

function GithubStarIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="-mt-px size-3.5 text-status-warning"
    >
      <path
        fillRule="evenodd"
        d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
        clipRule="evenodd"
      />
    </svg>
  )
}

// ==========================================
// 1. DESKTOP GITHUB BUTTON
// ==========================================
export function DesktopGithubButton({
  repo = REPO,
  className,
}: {
  repo?: string
  className?: string
}) {
  const stars = useGithubStars(repo)
  const [isHovered, setIsHovered] = React.useState(false)

  return (
    <a
      href={`https://github.com/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star on GitHub"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group inline-flex h-14 items-center gap-2 rounded-md px-1 text-muted-foreground motion-micro hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className
      )}
    >
      <span className="flex size-4 shrink-0 items-center justify-center motion-micro">
        <SiGithub className="size-4 fill-current" aria-hidden="true" />
      </span>

      <span className="relative h-5 overflow-hidden">
        <motion.span
          className="flex flex-col"
          initial={false}
          animate={{ y: isHovered ? -20 : 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.36 }}
        >
          <span
            data-type-role="label"
            className="flex h-5 items-center gap-1.5 font-medium tabular-nums"
          >
            {stars}
            <GithubStarIcon />
          </span>

          <span
            data-type-role="label"
            className="flex h-5 items-center font-medium text-foreground"
          >
            Star on GitHub
          </span>
        </motion.span>
      </span>
    </a>
  )
}

// ==========================================
// 2. MOBILE MEDIA CARD (Static Instant-Render Dock)
// Concentric radii: 24px outer (rounded-3xl) / 8px pad (p-2) / 16px inner (rounded-2xl)
// Zero entry animation, zero curtain overlay, zero layout shift.
// ==========================================
export interface MobileMediaCardProps {
  lightPreviewSrc?: string
  darkPreviewSrc?: string
  ctaText?: string
  copyUrl?: string
  repo?: string
  containerClassName?: string
  mediaContainerClassName?: string
  actionRowClassName?: string
  ctaButtonClassName?: string
  githubButtonClassName?: string
}

export function MobileMediaCard({
  lightPreviewSrc = "/ease-studio-preview-light.webp",
  darkPreviewSrc = "/ease-studio-preview-dark.webp",
  ctaText = "Copy desktop link",
  copyUrl = "https://ease.satisium.com",
  repo = REPO,
  containerClassName,
  mediaContainerClassName,
  actionRowClassName,
  ctaButtonClassName,
  githubButtonClassName,
}: MobileMediaCardProps) {
  const stars = useGithubStars(repo)
  const { copied, copy } = useCopy({ resetAfter: 2200 })

  return (
    <div
      className={cn(
        "relative flex w-full flex-col gap-2 rounded-3xl bg-muted p-2",
        containerClassName
      )}
    >
      {/* 16:9 STUDIO PREVIEW (renders instantly at full opacity) */}
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden rounded-2xl bg-background",
          mediaContainerClassName
        )}
      >
        <img
          src={lightPreviewSrc}
          alt="Ease desktop studio showing the cubic-bezier library and four kinetic tracks in light mode"
          width={1600}
          height={900}
          decoding="async"
          className="block h-full w-full object-cover object-top dark:hidden"
        />
        <img
          src={darkPreviewSrc}
          alt="Ease desktop studio showing the cubic-bezier library and four kinetic tracks in dark mode"
          width={1600}
          height={900}
          decoding="async"
          className="hidden h-full w-full object-cover object-top dark:block"
        />
      </div>

      {/* UNIFIED ACTION ROW (60% Primary CTA + 40% Quiet GitHub) */}
      <div
        className={cn(
          "relative surface-z-sticky flex h-11 w-full shrink-0 items-center justify-between gap-2",
          actionRowClassName
        )}
      >
        <button
          type="button"
          onClick={() => void copy(copyUrl)}
          aria-label="Copy studio link for desktop"
          className={cn(
            "tactile-sheen flex h-full w-3/5 shrink-0 motion-press cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-primary px-3 text-primary-foreground motion-micro hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            ctaButtonClassName
          )}
        >
          <HugeiconsIcon
            icon={copied ? CheckmarkCircle02Icon : Copy01Icon}
            strokeWidth={2}
            className="size-4 shrink-0"
          />
          <span
            data-type-role="label"
            aria-live="polite"
            className="py-0.5 font-medium whitespace-nowrap"
          >
            {copied ? "Link copied" : ctaText}
          </span>
        </button>

        <a
          href={`https://github.com/${repo}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Star on GitHub"
          className={cn(
            "group flex h-full flex-1 motion-press items-center justify-center gap-2 rounded-2xl bg-transparent px-2 text-muted-foreground motion-micro hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            githubButtonClassName
          )}
        >
          <span className="flex size-4 shrink-0 items-center justify-center motion-micro">
            <SiGithub className="size-4 fill-current" aria-hidden="true" />
          </span>

          <span
            data-type-role="label"
            className="flex items-center gap-1.5 font-medium tabular-nums"
          >
            {stars}
            <GithubStarIcon />
          </span>
        </a>
      </div>
    </div>
  )
}
