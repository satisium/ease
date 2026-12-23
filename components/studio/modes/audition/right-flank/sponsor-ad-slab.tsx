"use client"

import * as React from "react"
import { StarIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { SiGithub, SiDiscord, SiX } from "@icons-pack/react-simple-icons"
import {
  trackProductCtaClicked,
  trackSponsorClick,
  trackSponsorImpression,
} from "@/lib/analytics"
import { PROJECT, AUTHOR } from "@/lib/config"
import { features } from "@/lib/env"
import { cn } from "@/lib/utils"

export type SponsorAdVariant = "open-source" | "rent-space" | "satisium-ui"
export type SponsorVariant = SponsorAdVariant

export interface SponsorSlot {
  id: string
  scope: string
  placement?: string
  title: string
  description: string
  cta: string
  href: string
  activeFrom: string
  activeUntil: string
}

export interface SponsorsManifest {
  schemaVersion: number
  updatedAt: string
  slots: SponsorSlot[]
}

export const SPONSORS_MANIFEST_URL =
  "https://assets.satisium.com/sponsors/manifest.json"
export const SATISIUM_UI_CROSS_PROMO_URL =
  "https://ui.satisium.com?utm_source=ease&utm_medium=sponsor_house&utm_campaign=cross_promo"
export const SPONSOR_PLACEMENT = "sponsor-slab"

const SCOPE_PRIORITY = [
  "product:ease",
  "group:design",
  "ecosystem:satisium",
] as const

const MANIFEST_TIMEOUT_MS = 5000

export function isSponsorSlotActive(slot: SponsorSlot, now: Date): boolean {
  const from = Date.parse(slot.activeFrom)
  const until = Date.parse(slot.activeUntil)
  const ts = now.getTime()
  if (Number.isNaN(from) || Number.isNaN(until) || Number.isNaN(ts)) {
    return false
  }
  return from <= ts && ts <= until
}

export function resolveSponsorSlot(
  manifest: unknown,
  now: Date = new Date()
): SponsorSlot | null {
  if (!manifest || typeof manifest !== "object") return null
  const record = manifest as Record<string, unknown>
  if (record.schemaVersion !== 1 || !Array.isArray(record.slots)) return null

  const activeSlots = record.slots.filter((item): item is SponsorSlot => {
    if (!item || typeof item !== "object") return false
    const slot = item as Record<string, unknown>
    return (
      typeof slot.id === "string" &&
      typeof slot.scope === "string" &&
      typeof slot.title === "string" &&
      typeof slot.description === "string" &&
      typeof slot.cta === "string" &&
      typeof slot.href === "string" &&
      typeof slot.activeFrom === "string" &&
      typeof slot.activeUntil === "string" &&
      isSponsorSlotActive(item as SponsorSlot, now)
    )
  })

  for (const scope of SCOPE_PRIORITY) {
    const match = activeSlots.find((slot) => slot.scope === scope)
    if (match) return match
  }

  return null
}

interface SponsorAdSlabProps {
  initialVariant?: SponsorAdVariant
  className?: string
}

export function SponsorAdSlab({
  initialVariant = "open-source",
  className,
}: SponsorAdSlabProps) {
  const sectionRef = React.useRef<HTMLElement | null>(null)
  const impressionSentRef = React.useRef(false)

  const [variant] = React.useState<SponsorAdVariant>(
    features.sponsors ? "satisium-ui" : initialVariant
  )
  const [stars, setStars] = React.useState<number | null>(null)
  const [activeSlot, setActiveSlot] = React.useState<SponsorSlot | null>(null)

  React.useEffect(() => {
    const controller = new AbortController()

    async function fetchStars() {
      try {
        const res = await fetch("https://api.github.com/repos/satisium/ease", {
          signal: controller.signal,
          headers: { Accept: "application/vnd.github.v3+json" },
        })
        if (!res.ok) return
        const data = await res.json()
        if (
          typeof data?.stargazers_count === "number" &&
          data.stargazers_count > 0
        ) {
          setStars(data.stargazers_count)
        }
      } catch {
        // Silently swallow network errors, rate limits, or offline mode
      }
    }

    void fetchStars()

    return () => {
      controller.abort()
    }
  }, [])

  React.useEffect(() => {
    if (!features.sponsors) return

    const controller = new AbortController()
    const timer = window.setTimeout(
      () => controller.abort(),
      MANIFEST_TIMEOUT_MS
    )

    async function fetchManifest() {
      try {
        const res = await fetch(SPONSORS_MANIFEST_URL, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        })
        if (!res.ok) return
        const data = await res.json()
        const resolved = resolveSponsorSlot(data)
        if (resolved) {
          setActiveSlot(resolved)
        }
      } catch {
        // Fail silently to house card fallback
      } finally {
        window.clearTimeout(timer)
      }
    }

    void fetchManifest()

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [])

  React.useEffect(() => {
    const node = sectionRef.current
    if (!node || !activeSlot || impressionSentRef.current) return
    if (typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      (entries) => {
        if (impressionSentRef.current) return
        const visible = entries.some((entry) => entry.isIntersecting)
        if (!visible) return
        impressionSentRef.current = true
        trackSponsorImpression({
          sponsor_id: activeSlot.id,
          slot_scope: activeSlot.scope,
          placement: activeSlot.placement ?? SPONSOR_PLACEMENT,
        })
        observer.disconnect()
      },
      { threshold: 0.25 }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [activeSlot])

  const placement = activeSlot?.placement ?? SPONSOR_PLACEMENT

  return (
    <section
      ref={sectionRef}
      aria-label="Sponsor & Partner Placement"
      className={cn(
        "flex shrink-0 flex-col gap-2.5 rounded-2xl bg-background p-4 motion-instant select-none",
        className
      )}
    >
      {activeSlot ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <h3
              data-type-role="panel-title"
              className="font-semibold text-foreground"
            >
              {activeSlot.title}
            </h3>
            <span
              data-type-role="control"
              className="inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 font-medium text-muted-foreground"
            >
              Sponsor
            </span>
          </div>

          <p data-type-role="body-xs" className="text-muted-foreground">
            {activeSlot.description}
          </p>

          <div className="pt-0.5">
            <a
              href={activeSlot.href}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() =>
                trackSponsorClick({
                  sponsor_id: activeSlot.id,
                  slot_scope: activeSlot.scope,
                  placement,
                  href: activeSlot.href,
                })
              }
              aria-label={activeSlot.cta}
              data-type-role="panel-title"
              className={cn(
                "tactile-sheen-subtle inline-flex h-8 w-fit cursor-pointer items-center justify-center rounded-lg bg-secondary px-3 font-medium text-foreground motion-instant hover:bg-muted",
                "motion-press motion-micro"
              )}
            >
              <span>{activeSlot.cta}</span>
            </a>
          </div>
        </>
      ) : (
        <>
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2">
            <h3
              data-type-role="panel-title"
              className="font-semibold text-foreground"
            >
              {variant === "open-source" && "Open Source · MIT"}
              {variant === "rent-space" && "Feature your product here"}
              {variant === "satisium-ui" && "Build faster with Satisium UI"}
            </h3>

            {/* Quiet GitHub star pill: only rendered if stars > 0 */}
            {variant === "open-source" && stars !== null && stars > 0 && (
              <span
                data-type-role="control"
                className="tactile-sheen-subtle inline-flex items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 font-medium text-foreground tabular-nums"
              >
                <HugeiconsIcon
                  icon={StarIcon}
                  // color-engine-ignore: third-party brand mark color
                  className="size-2.5 fill-[#e3b341] text-[#e3b341] [&_path]:fill-[#e3b341]"
                />
                {stars}
              </span>
            )}
          </div>

          {/* Body Copy */}
          <p data-type-role="body-xs" className="text-muted-foreground">
            {variant === "open-source" &&
              "Free, local-first, and built in the open. Star the repo, join Discord, or follow on X."}
            {variant === "rent-space" &&
              "Put your devtool, library, or SaaS directly inside the Ease studio where modern builders craft daily."}
            {variant === "satisium-ui" &&
              "Production-ready components, kinetic tokens, and fluid layout foundations crafted for design engineers."}
          </p>

          {/* Action Row */}
          <div className="pt-0.5">
            {variant === "open-source" && (
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={PROJECT.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Star Satisium Ease on GitHub"
                  data-type-role="panel-title"
                  className={cn(
                    "tactile-sheen-subtle inline-flex h-8 w-fit cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-secondary px-3 font-medium text-foreground motion-instant hover:bg-muted",
                    "motion-press motion-micro"
                  )}
                >
                  <SiGithub className="size-3.5 fill-current text-foreground" />
                  <span>Star on GitHub</span>
                </a>
                <a
                  href={AUTHOR.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Join Satisium Discord community"
                  data-type-role="panel-title"
                  className={cn(
                    "inline-flex h-8 w-fit cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-muted px-2.5 font-medium text-muted-foreground motion-instant hover:bg-secondary hover:text-foreground",
                    "motion-press motion-micro"
                  )}
                >
                  {/* color-engine-ignore: third-party brand mark color */}
                  <SiDiscord className="size-3.5 fill-[#5865F2] text-[#5865F2]" />
                  <span>Discord</span>
                </a>
                <a
                  href={AUTHOR.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Satishkumar on X"
                  title="Follow @iamsatish4564 on X"
                  className={cn(
                    "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-muted text-muted-foreground motion-instant hover:bg-secondary hover:text-foreground",
                    "motion-press motion-micro"
                  )}
                >
                  <SiX className="size-3 fill-current text-foreground" />
                </a>
              </div>
            )}

            {variant === "rent-space" && (
              <a
                href="mailto:sponsors@satisium.com?subject=Sponsor%20Satisium%20Ease"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rent this space to sponsor Satisium Ease"
                data-type-role="panel-title"
                className={cn(
                  "tactile-sheen-subtle inline-flex h-8 w-fit cursor-pointer items-center justify-center rounded-lg bg-secondary px-3 font-medium text-foreground motion-instant hover:bg-muted",
                  "motion-press motion-micro"
                )}
              >
                <span>Rent This Space</span>
              </a>
            )}

            {variant === "satisium-ui" && (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={SATISIUM_UI_CROSS_PROMO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackProductCtaClicked({
                      from_app: "ease",
                      to_app: "ui",
                      placement: SPONSOR_PLACEMENT,
                    })
                  }
                  aria-label="Explore Satisium UI component library"
                  data-type-role="panel-title"
                  className={cn(
                    "tactile-sheen-subtle inline-flex h-8 w-fit cursor-pointer items-center justify-center rounded-lg bg-secondary px-3 font-medium text-foreground motion-instant hover:bg-muted",
                    "motion-press motion-micro"
                  )}
                >
                  <span>Explore Satisium UI</span>
                </a>
                <a
                  href="mailto:sponsors@satisium.com?subject=Sponsor%20Satisium%20Ease"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-type-role="control"
                  className="text-muted-foreground motion-instant hover:text-foreground"
                >
                  Sponsor
                </a>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
