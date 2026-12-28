"use client"

import React, { useId } from "react"
import { cn } from "@/lib/utils"

export interface SatisiumLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string
  /** Upper-right dome fill (~58% area). Defaults to `var(--brand-group)`. */
  largeFill?: string
  /** Flared central saddle channel fill (~29% area). Defaults to `var(--brand-product)`. */
  midFill?: string
  /** Lower-left corner cap fill (~13% area). Defaults to `var(--brand-product)`. */
  smallFill?: string
  /** @deprecated Legacy 3D orb prop retained for backwards compatibility. */
  squircleColor?: string
  /** @deprecated Legacy 3D orb prop retained for backwards compatibility. */
  orbColor?: string
  /** @deprecated Legacy 3D orb prop retained for backwards compatibility. */
  housingColor?: string
  /** @deprecated Legacy 3D orb prop retained for backwards compatibility. */
  screenColor?: string
  /** @deprecated Legacy 3D orb prop retained for backwards compatibility. */
  primaryColor?: string
}

// Continuous-curvature Apple-style squircle (108x108 viewBox, flat, wrapper-free)
export const APPLE_SQUIRCLE_PATH =
  "M 43 0 H 65 " +
  "C 83.5 0 93.2 4.0 98.6 9.4 " +
  "C 104.0 14.8 108 24.5 108 43 " +
  "V 65 " +
  "C 108 83.5 104.0 93.2 98.6 98.6 " +
  "C 93.2 104.0 83.5 108 65 108 " +
  "H 43 " +
  "C 24.5 108 14.8 104.0 9.4 98.6 " +
  "C 4.0 93.2 0 83.5 0 65 " +
  "V 43 " +
  "C 0 24.5 4.0 14.8 9.4 9.4 " +
  "C 14.8 4.0 24.5 0 43 0 Z"

// Opposing back-to-back basketball-seam zones (rLarge=108, rSmall=68, seamWidth=8.5)
const BARE_ZONES = {
  large:
    "M 28 -28 " + "A 108 108 0 0 0 136 80 " + "L 260 80 L 260 -260 L 28 -260 Z",
  mid:
    "M 19.5 -28 " +
    "A 116.5 116.5 0 0 0 136 88.5 " +
    "L 260 88.5 L 260 260 " +
    "L 48.5 260 L 48.5 136 " +
    "A 76.5 76.5 0 0 0 -28 59.5 " +
    "L -260 59.5 L -260 -260 " +
    "L 19.5 -260 Z",
  small:
    "M -28 68 " + "A 68 68 0 0 1 40 136 " + "L 40 260 L -260 260 L -260 68 Z",
} as const

export const SatisiumLogo: React.FC<SatisiumLogoProps> = ({
  size = 32,
  className,
  largeFill = "var(--brand-group)",
  midFill = "var(--brand-product)",
  smallFill = "var(--brand-product)",
  squircleColor: _squircleColor,
  orbColor: _orbColor,
  housingColor: _housingColor,
  screenColor: _screenColor,
  primaryColor: _primaryColor,
  ...props
}) => {
  const uid = useId().replace(/:/g, "")
  const clipId = `satisium-sq-${uid}`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 108 108"
      width={size}
      height={size}
      fill="none"
      className={cn("shrink-0 select-none", className)}
      {...props}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={APPLE_SQUIRCLE_PATH} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <path d={BARE_ZONES.large} fill={largeFill} />
        <path d={BARE_ZONES.mid} fill={midFill} />
        <path d={BARE_ZONES.small} fill={smallFill} />
      </g>
    </svg>
  )
}
