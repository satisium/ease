"use client"

import * as React from "react"

import { SatisiumLogo } from "@/components/satisium-logo"
import { MinimalThemeSwitcher } from "@/components/home/minimal-theme-switcher"
import { Badge } from "@/components/ui/badge"
import { REPO } from "@/lib/social-links"
import { cn } from "@/lib/utils"

import { MobileMediaCard } from "./hero-footer-components"
import {
  HeroSquircle,
  resolvePrefixLength,
  syncHeroSquircleElement,
} from "../hero-squircle"

export interface HeroVariant1Props {
  className?: string
  text?: string
  badgeText?: string
  description?: React.ReactNode
  prefixLength?: number
  lightPreviewSrc?: string
  darkPreviewSrc?: string
  ctaText?: string
  copyUrl?: string
  repo?: string
}

export type HeroProps = React.ComponentProps<"div">

/**
 * Static, zero-animation hero shell.
 * Everything paints immediately at full opacity on load and reload.
 */
export function Hero({ className, children, ...props }: HeroProps) {
  return (
    <div
      className={cn("relative flex w-full flex-1 flex-col", className)}
      {...props}
    >
      {children}
    </div>
  )
}

export type HeroTopBarProps = React.ComponentProps<"header">

export function HeroTopBarBrand({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex h-7 w-7 items-center justify-center sm:h-8 sm:w-8",
        className
      )}
      {...props}
    >
      {children ?? (
        <SatisiumLogo
          size="100%"
          largeFill="var(--brand-group)"
          midFill="var(--brand-product)"
          smallFill="var(--brand-product)"
        />
      )}
    </div>
  )
}

export function HeroTopBar({ className, children, ...props }: HeroTopBarProps) {
  return (
    <header
      className={cn(
        "relative surface-z-raised flex w-full shrink-0 items-center justify-between",
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <HeroTopBarBrand />
          <MinimalThemeSwitcher />
        </>
      )}
    </header>
  )
}

export type HeroBadgeProps = React.ComponentProps<"div">

export function HeroBadge({ className, children, ...props }: HeroBadgeProps) {
  return (
    <div
      className={cn(
        "-mt-0.5 ml-1.5 shrink-0 self-start sm:-mt-1 sm:ml-2",
        className
      )}
      {...props}
    >
      <Badge
        data-type-role="caption"
        className="h-4.5 rounded-md border-none bg-secondary px-1.5 font-medium text-muted-foreground tabular-nums select-none hover:bg-secondary sm:h-5 sm:px-2"
      >
        {children}
      </Badge>
    </div>
  )
}

export interface HeroCanvasProps extends React.ComponentProps<"div"> {
  className?: string
  text?: string
  badgeText?: string
  prefixLength?: number
  children?: React.ReactNode
}

export function HeroCanvas({
  className,
  text = "ease.satisium.com",
  badgeText = "v1.0",
  prefixLength,
  children,
  ...props
}: HeroCanvasProps) {
  const pillRef = React.useRef<HTMLSpanElement>(null)
  const squircleRef = React.useRef<HTMLDivElement>(null)
  const [svgReady, setSvgReady] = React.useState(false)

  const splitAt = resolvePrefixLength(text, prefixLength)
  const prefix = text.slice(0, splitAt)
  const suffix = text.slice(splitAt)

  // Synchronously fit the exact continuous-curvature squircle path with zero animation
  React.useLayoutEffect(() => {
    const sync = () => {
      const pill = pillRef.current
      const sq = squircleRef.current
      if (!pill || !sq) return
      const w = Math.round(pill.offsetWidth)
      const h = Math.round(pill.offsetHeight)
      if (w === 0 || h === 0) return
      const r = Math.round(h * 0.24)
      syncHeroSquircleElement(sq, w, h, r)
      sq.style.width = `${w}px`
      sq.style.height = `${h}px`
      sq.style.opacity = "1"
      setSvgReady(true)
    }

    sync()

    let ro: ResizeObserver | undefined
    if (typeof ResizeObserver !== "undefined" && pillRef.current) {
      ro = new ResizeObserver(sync)
      ro.observe(pillRef.current)
    }
    if (typeof document !== "undefined" && "fonts" in document) {
      void document.fonts.ready.then(sync)
    }
    return () => {
      ro?.disconnect()
    }
  }, [prefix])

  return (
    <div
      className={cn(
        "relative surface-z-base flex flex-col items-center justify-center px-0 text-center sm:px-4",
        className
      )}
      {...props}
    >
      <div className="inline-flex items-center justify-center">
        {children ?? (
          <h1
            data-type-role="heroDisplay"
            className="inline-flex items-center font-semibold text-foreground select-none"
          >
            <span
              ref={pillRef}
              className={cn(
                "relative inline-flex items-center justify-center text-brand-product-foreground",
                !svgReady &&
                  "tactile-sheen rounded-xl bg-brand-product surface-drop-xl"
              )}
              style={{
                paddingInline: "0.27em",
                paddingBlock: "0.08em",
                marginRight: "0.14em",
              }}
            >
              <HeroSquircle
                ref={squircleRef}
                isAtRest
                className="opacity-100"
              />
              <span className="relative surface-z-raised">{prefix}</span>
            </span>
            <span>{suffix}</span>
          </h1>
        )}

        {badgeText && <HeroBadge>{badgeText}</HeroBadge>}
      </div>
    </div>
  )
}

export type HeroDescriptionProps = React.ComponentProps<"p">

export function HeroDescription({
  className,
  children,
  ...props
}: HeroDescriptionProps) {
  return (
    <p
      data-type-role="body-sm"
      className={cn(
        "mx-auto mt-3.5 max-w-xs text-center text-balance text-muted-foreground sm:mt-4 sm:max-w-sm",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

export interface HeroActionsProps extends React.ComponentProps<"footer"> {
  className?: string
  children?: React.ReactNode
  lightPreviewSrc?: string
  darkPreviewSrc?: string
  ctaText?: string
  copyUrl?: string
  repo?: string
}

export function HeroActions({
  className,
  children,
  lightPreviewSrc = "/ease-studio-preview-light.webp",
  darkPreviewSrc = "/ease-studio-preview-dark.webp",
  ctaText = "Copy desktop link",
  copyUrl = "https://ease.satisium.com",
  repo = REPO,
  ...props
}: HeroActionsProps) {
  return (
    <footer
      className={cn(
        "relative surface-z-raised mx-auto mt-8 flex w-full max-w-md shrink-0 flex-col sm:mt-10 md:max-w-xl",
        className
      )}
      {...props}
    >
      {children ?? (
        <MobileMediaCard
          lightPreviewSrc={lightPreviewSrc}
          darkPreviewSrc={darkPreviewSrc}
          ctaText={ctaText}
          copyUrl={copyUrl}
          repo={repo}
        />
      )}
    </footer>
  )
}

export function HeroVariant1({
  className,
  text = "ease.satisium.com",
  badgeText = "v1.0",
  description = "Desktop-only easing visualizer to select, customize, compare, and export any curve.",
  prefixLength,
  lightPreviewSrc = "/ease-studio-preview-light.webp",
  darkPreviewSrc = "/ease-studio-preview-dark.webp",
  ctaText = "Copy desktop link",
  copyUrl = "https://ease.satisium.com",
  repo = REPO,
}: HeroVariant1Props) {
  return (
    <Hero className={className}>
      <HeroTopBar />
      <div className="my-auto flex w-full flex-col items-center py-8 sm:py-12">
        <HeroCanvas
          text={text}
          badgeText={badgeText}
          prefixLength={prefixLength}
        />
        {description && <HeroDescription>{description}</HeroDescription>}
        <HeroActions
          lightPreviewSrc={lightPreviewSrc}
          darkPreviewSrc={darkPreviewSrc}
          ctaText={ctaText}
          copyUrl={copyUrl}
          repo={repo}
        />
      </div>
    </Hero>
  )
}
