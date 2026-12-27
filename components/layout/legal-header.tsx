"use client"

import * as React from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft01Icon,
  Moon02Icon,
  Sun02Icon,
} from "@hugeicons/core-free-icons"

import { SatisiumLogo } from "@/components/satisium-logo"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

interface LegalHeaderProps {
  activeSlug: "privacy" | "terms" | "cookies"
}

const LEGAL_TABS = [
  { slug: "privacy", label: "Privacy", href: ROUTES.privacy },
  { slug: "terms", label: "Terms", href: ROUTES.terms },
  { slug: "cookies", label: "Cookies", href: ROUTES.cookies },
] as const

export function LegalHeader({ activeSlug }: LegalHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  return (
    <aside className="mb-10 lg:sticky lg:top-14 lg:mb-0 lg:w-44 lg:shrink-0 lg:self-start">
      {/* Mobile / Tablet header (< 1024px) */}
      <div className="space-y-4 lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={ROUTES.home}
            className="inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SatisiumLogo
              size={24}
              largeFill="var(--brand-group)"
              midFill="var(--brand-product)"
              smallFill="var(--brand-product)"
            />
            <span
              data-type-role="title-sm"
              className="font-semibold text-foreground"
            >
              Ease
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href={ROUTES.home}
              data-type-role="label"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-muted-foreground motion-micro hover:bg-muted hover:text-foreground"
            >
              <HugeiconsIcon
                icon={ArrowLeft01Icon}
                strokeWidth={2}
                className="size-4"
              />
              <span>Studio</span>
            </Link>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {mounted && resolvedTheme === "dark" ? (
                <HugeiconsIcon
                  icon={Sun02Icon}
                  strokeWidth={2}
                  className="size-4"
                />
              ) : (
                <HugeiconsIcon
                  icon={Moon02Icon}
                  strokeWidth={2}
                  className="size-4"
                />
              )}
            </Button>
          </div>
        </div>

        <nav
          aria-label="Legal documents"
          className="flex items-center gap-1 overflow-x-auto rounded-xl bg-muted p-1"
        >
          {LEGAL_TABS.map((tab) => {
            const active = tab.slug === activeSlug
            return (
              <Link
                key={tab.slug}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                data-type-role="label"
                className={cn(
                  "inline-flex h-8 flex-1 items-center justify-center rounded-lg px-3 whitespace-nowrap motion-micro",
                  active
                    ? "bg-background text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Desktop sticky left rail (>= 1024px) */}
      <div className="hidden lg:flex lg:flex-col lg:gap-7">
        <div className="space-y-3">
          <Link
            href={ROUTES.home}
            className="inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SatisiumLogo
              size={24}
              largeFill="var(--brand-group)"
              midFill="var(--brand-product)"
              smallFill="var(--brand-product)"
            />
            <span
              data-type-role="title-sm"
              className="font-semibold text-foreground"
            >
              Ease
            </span>
          </Link>

          <Link
            href={ROUTES.home}
            data-type-role="body-xs"
            className="flex w-fit items-center gap-1 rounded-md py-0.5 text-muted-foreground motion-micro hover:text-foreground"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              strokeWidth={2}
              className="size-3.5"
            />
            <span>Back to Ease</span>
          </Link>
        </div>

        <nav aria-label="Legal documents" className="flex flex-col gap-1">
          {LEGAL_TABS.map((tab) => {
            const active = tab.slug === activeSlug
            return (
              <Link
                key={tab.slug}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                data-type-role="label"
                className={cn(
                  "flex h-8 items-center rounded-lg px-2.5 motion-micro",
                  active
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {tab.label}
              </Link>
            )
          })}
        </nav>

        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="h-8 gap-2 px-2.5 text-muted-foreground hover:text-foreground"
          >
            {mounted && resolvedTheme === "dark" ? (
              <>
                <HugeiconsIcon
                  icon={Sun02Icon}
                  strokeWidth={2}
                  className="size-4"
                />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <HugeiconsIcon
                  icon={Moon02Icon}
                  strokeWidth={2}
                  className="size-4"
                />
                <span>Dark mode</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </aside>
  )
}
