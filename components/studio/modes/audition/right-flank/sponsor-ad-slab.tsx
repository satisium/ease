"use client"

import * as React from "react"
import { StarIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { SiGithub, SiDiscord, SiX } from "@icons-pack/react-simple-icons"
import { PROJECT, AUTHOR } from "@/lib/config"
import { cn } from "@/lib/utils"
import { env } from "@/lib/env"

export type SponsorAdVariant = "open-source" | "rent-space" | "satisium-ui"
export type SponsorVariant = SponsorAdVariant

interface SponsorAdSlabProps {
  initialVariant?: SponsorAdVariant
  className?: string
}

const isDev = env.NODE_ENV === "development"

export function SponsorAdSlab({
  initialVariant = "open-source",
  className,
}: SponsorAdSlabProps) {
  const [variant, setVariant] = React.useState<SponsorAdVariant>(initialVariant)
  const [stars, setStars] = React.useState<number | null>(null)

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

  // In development only, clicking headline cycles through variants
  const handleToggleVariant = () => {
    if (!isDev) return
    setVariant((prev) => {
      if (prev === "open-source") return "rent-space"
      if (prev === "rent-space") return "satisium-ui"
      return "open-source"
    })
  }

  return (
    <section
      aria-label="Sponsor & Partner Placement"
      className={cn(
        "flex shrink-0 flex-col gap-2.5 rounded-2xl bg-background p-4 motion-instant select-none",
        className
      )}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <h3
          onClick={isDev ? handleToggleVariant : undefined}
          title={
            isDev ? "Click to cycle sponsor ad variant (dev only)" : undefined
          }
          data-type-role="panel-title"
          className={cn(
            "font-semibold text-foreground",
            isDev && "cursor-pointer"
          )}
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
            href="mailto:satisiumhq@gmail.com?subject=Sponsor%20Satisium%20Ease"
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
          <a
            href="https://ui.satisium.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Explore Satisium UI component library"
            data-type-role="panel-title"
            className={cn(
              "tactile-sheen-subtle inline-flex h-8 w-fit cursor-pointer items-center justify-center rounded-lg bg-secondary px-3 font-medium text-foreground motion-instant hover:bg-muted",
              "motion-press motion-micro"
            )}
          >
            <span>Explore Satisium UI</span>
          </a>
        )}
      </div>
    </section>
  )
}
