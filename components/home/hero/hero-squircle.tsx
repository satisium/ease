"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface HeroSquircleMetrics {
  prefixChars: HTMLElement[]
  rightSideChars: HTMLElement[]
  width: number
  height: number
  squircleX: number
  squircleY: number
  slideAmount: number
  cornerRadius: number
}

export function resolvePrefixLength(
  text: string,
  prefixLength?: number
): number {
  if (typeof prefixLength === "number" && prefixLength > 0) {
    return Math.min(prefixLength, text.length)
  }
  const dotIndex = text.indexOf(".")
  return dotIndex > 0 ? dotIndex : Math.min(2, text.length)
}

/**
 * Builds a continuous-curvature squircle (smooth rounded rectangle) SVG path.
 * Preserves straight edges for wide pills (e.g. "ease") while blending smoothly
 * into every corner with Apple/Figma-style cubic Bézier shoulders.
 */
export function buildSquirclePath(
  rawWidth: number,
  rawHeight: number,
  rawRadius: number,
  inset = 0
): string {
  const x0 = inset
  const y0 = inset
  const w = Math.max(0, rawWidth - inset * 2)
  const h = Math.max(0, rawHeight - inset * 2)
  if (w === 0 || h === 0) return ""

  const r = Math.max(0, rawRadius - inset)
  const p = Math.min(r * 1.52, w / 2, h / 2)
  const c = p * 0.16

  const x1 = x0 + w
  const y1 = y0 + h
  const fmt = (n: number) => Number(n.toFixed(2))

  return [
    `M ${fmt(x0 + p)} ${fmt(y0)}`,
    `L ${fmt(x1 - p)} ${fmt(y0)}`,
    `C ${fmt(x1 - c)} ${fmt(y0)}, ${fmt(x1)} ${fmt(y0 + c)}, ${fmt(x1)} ${fmt(y0 + p)}`,
    `L ${fmt(x1)} ${fmt(y1 - p)}`,
    `C ${fmt(x1)} ${fmt(y1 - c)}, ${fmt(x1 - c)} ${fmt(y1)}, ${fmt(x1 - p)} ${fmt(y1)}`,
    `L ${fmt(x0 + p)} ${fmt(y1)}`,
    `C ${fmt(x0 + c)} ${fmt(y1)}, ${fmt(x0)} ${fmt(y1 - c)}, ${fmt(x0)} ${fmt(y1 - p)}`,
    `L ${fmt(x0)} ${fmt(y0 + p)}`,
    `C ${fmt(x0)} ${fmt(y0 + c)}, ${fmt(x0 + c)} ${fmt(y0)}, ${fmt(x0 + p)} ${fmt(y0)}`,
    "Z",
  ].join(" ")
}

/**
 * Measures the actual visual ink center Y of a prefix slice relative to its
 * rendered box top via Canvas 2D metrics so all-x-height words (e.g. "ease")
 * sit optically centered inside the squircle without descender bias.
 */
export function measureOpticalCenterY(
  el: HTMLElement,
  text: string,
  boxHeight: number,
  fontSize: number
): number {
  const fallback = boxHeight / 2
  if (typeof document === "undefined" || !text) return fallback

  try {
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return fallback

    const computed = window.getComputedStyle(el)
    ctx.font = `${computed.fontStyle} ${computed.fontWeight} ${computed.fontSize} ${computed.fontFamily}`
    const m = ctx.measureText(text)

    if (
      typeof m.actualBoundingBoxAscent !== "number" ||
      typeof m.actualBoundingBoxDescent !== "number" ||
      (m.actualBoundingBoxAscent === 0 && m.actualBoundingBoxDescent === 0)
    ) {
      return fallback
    }

    const fbAscent = m.fontBoundingBoxAscent || fontSize * 0.8
    const fbDescent = m.fontBoundingBoxDescent || fontSize * 0.2
    const halfLeading = (boxHeight - (fbAscent + fbDescent)) / 2
    const baselineY = halfLeading + fbAscent

    const inkTop = baselineY - m.actualBoundingBoxAscent
    const inkBottom = baselineY + m.actualBoundingBoxDescent
    const opticalCenter = (inkTop + inkBottom) / 2

    const clampedDelta = Math.max(
      -fontSize * 0.1,
      Math.min(fontSize * 0.12, opticalCenter - fallback)
    )
    return fallback + clampedDelta
  } catch {
    return fallback
  }
}

export function calculateHeroSquircleMetrics(
  wrapper: HTMLElement | null,
  prefixLength: number
): HeroSquircleMetrics | null {
  if (!wrapper) return null

  const chars = wrapper.querySelectorAll(
    ".piano-char-container"
  ) as NodeListOf<HTMLElement>
  if (!chars || chars.length === 0) return null

  const prefixChars = Array.from(chars).slice(0, prefixLength)
  const rightSideChars = Array.from(chars).slice(prefixLength)
  if (prefixChars.length === 0) return null

  const wrapperRect = wrapper.getBoundingClientRect()
  const firstChar = prefixChars[0]!
  const lastPrefixChar = prefixChars[prefixChars.length - 1]!
  const firstRect = firstChar.getBoundingClientRect()
  const lastRect = lastPrefixChar.getBoundingClientRect()

  const left = firstRect.left - wrapperRect.left
  const top = firstRect.top - wrapperRect.top
  const textWidth = lastRect.right - firstRect.left
  const textHeight = firstRect.height

  const computed = window.getComputedStyle(firstChar)
  const fontSize = parseFloat(computed.fontSize) || 24

  // Symmetrical 1:1 squircle for short prefixes (<= 2 chars), balanced keycap pill otherwise
  const isSquare = prefixLength <= 2
  const pillHeight = Math.round(fontSize * 1.22)
  const width = isSquare
    ? Math.max(
        Math.round(fontSize * 1.24),
        Math.round(textWidth + fontSize * 0.34)
      )
    : Math.round(textWidth + fontSize * 0.54)
  const height = isSquare ? width : pillHeight
  const cornerRadius = Math.round(height * 0.24)

  const prefixText = prefixChars
    .map((el) => el.getAttribute("data-char") || el.textContent?.[0] || "")
    .join("")
  const opticalCenterOffsetY = measureOpticalCenterY(
    firstChar,
    prefixText,
    textHeight,
    fontSize
  )

  const centerX = left + textWidth / 2
  const centerY = top + opticalCenterOffsetY
  const squircleX = centerX - width / 2
  const squircleY = centerY - height / 2

  const gap = Math.max(5, Math.round(fontSize * 0.14))
  const slideAmount = squircleX + width - (left + textWidth) + gap

  return {
    prefixChars,
    rightSideChars,
    width,
    height,
    squircleX,
    squircleY,
    slideAmount,
    cornerRadius,
  }
}

export function syncHeroSquircleElement(
  container: HTMLElement | null,
  width: number,
  height: number,
  cornerRadius: number
): void {
  if (!container) return
  const svg = container.querySelector<SVGSVGElement>("[data-squircle-svg]")
  if (!svg) return

  const outer = buildSquirclePath(width, height, cornerRadius, 0)
  const inner = buildSquirclePath(width, height, cornerRadius, 0.5)

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`)
  container.querySelector("[data-squircle-base]")?.setAttribute("d", outer)
  container.querySelector("[data-squircle-sheen]")?.setAttribute("d", outer)
  container.querySelector("[data-squircle-rim]")?.setAttribute("d", inner)
}

export interface HeroSquircleProps {
  id?: string
  isAtRest?: boolean
  className?: string
}

export const HeroSquircle = React.forwardRef<HTMLDivElement, HeroSquircleProps>(
  ({ id = "hero-squircle", isAtRest = false, className }, ref) => {
    const gradientIdPrefix = React.useId()
    const sheenGradientId = `${gradientIdPrefix}-squircle-sheen`
    const rimGradientId = `${gradientIdPrefix}-squircle-rim`

    return (
      <div
        id={id}
        ref={ref}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-0 left-0 z-0 opacity-0 will-change-transform",
          isAtRest && "surface-drop-xl",
          className
        )}
      >
        <svg
          data-squircle-svg
          className="block h-full w-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={sheenGradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--brand-foreground)"
                stopOpacity={0.22}
              />
              <stop
                offset="48%"
                stopColor="var(--brand-foreground)"
                stopOpacity={0}
              />
              <stop
                offset="100%"
                stopColor="var(--brand-product-foreground)"
                stopOpacity={0.08}
              />
            </linearGradient>
            <linearGradient id={rimGradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--brand-foreground)"
                stopOpacity={0.5}
              />
              <stop
                offset="42%"
                stopColor="var(--brand-foreground)"
                stopOpacity={0.04}
              />
              <stop
                offset="100%"
                stopColor="var(--brand-product-foreground)"
                stopOpacity={0.18}
              />
            </linearGradient>
          </defs>
          <path data-squircle-base fill="var(--brand-product)" />
          <path data-squircle-sheen fill={`url(#${sheenGradientId})`} />
          <path
            data-squircle-rim
            fill="none"
            stroke={`url(#${rimGradientId})`}
            strokeWidth={1}
          />
        </svg>
      </div>
    )
  }
)

HeroSquircle.displayName = "HeroSquircle"
