"use client"

import * as React from "react"
import Link from "next/link"
import packageJson from "@/package.json"
import { SatisiumLogo } from "@/components/satisium-logo"
import { env } from "@/lib/env"

const APP_VERSION = (
  env.NEXT_PUBLIC_APP_VERSION || packageJson.version
).replace(/^v/, "")

export interface BrandSlabProps {
  title?: string
  meta?: string
  href?: string
  ariaLabel?: string
}

export function BrandSlab({
  title = "Ease",
  meta = `v${APP_VERSION}`,
  href,
  ariaLabel = "Studio Brand Lockup",
}: BrandSlabProps) {
  const lockup = (
    <>
      <div className="flex items-center gap-2.5">
        <SatisiumLogo
          size={28}
          largeFill="var(--brand-group)"
          midFill="var(--brand-product)"
          smallFill="var(--brand-product)"
          className="shrink-0"
        />
        <span
          data-type-role="title-md"
          className="font-semibold text-foreground"
        >
          {title}
        </span>
      </div>
      <span
        data-type-role="body-xs"
        className="font-normal text-muted-foreground"
      >
        {meta}
      </span>
    </>
  )

  return (
    <header
      aria-label={ariaLabel}
      className="flex shrink-0 flex-col select-none"
    >
      {/* BRAND CHASSIS: DUAL-BOX (BOX-IN-BOX) WITH CONCAVE INVERSE FILLETS */}
      <div className="flex flex-col items-end">
        {/* The Outer Box Chassis: Ultra-thin subtle brand razor bezel */}
        <div className="tactile-sheen flex w-full flex-col rounded-2xl bg-brand p-0.5 motion-instant">
          {/* The Inner Box Slab: Elevated height with prominent brand lockup */}
          {href ? (
            <Link
              href={href}
              className="flex h-12 w-full items-center justify-between rounded-xl bg-background px-3.5 motion-instant hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {lockup}
            </Link>
          ) : (
            <div className="flex h-12 w-full items-center justify-between rounded-xl bg-background px-3.5 motion-instant">
              {lockup}
            </div>
          )}
        </div>

        {/* Satisium Folded Architectural Index Tab with Continuous Inverse Fillets */}
        <div className="tactile-sheen-tab relative -mt-px mr-3.5 inline-flex h-6 items-center justify-center rounded-b-md bg-brand px-3 text-brand-foreground select-none">
          {/* Left Concave Inverse Fillet */}
          <svg
            className="pointer-events-none absolute top-0 right-full h-2 w-2"
            viewBox="0 0 8 8"
            fill="none"
            style={{ fill: "var(--brand)" }}
            aria-hidden="true"
          >
            <path d="M0 0 A 8 8 0 0 1 8 8 L 8 0 Z" />
          </svg>

          {/* Right Concave Inverse Fillet */}
          <svg
            className="pointer-events-none absolute top-0 left-full h-2 w-2"
            viewBox="0 0 8 8"
            fill="none"
            style={{ fill: "var(--brand)" }}
            aria-hidden="true"
          >
            <path d="M0 8 A 8 8 0 0 1 8 0 L 0 0 Z" />
          </svg>

          <span data-type-role="body-xs" className="">
            <span className="font-normal opacity-90">A tool by </span>
            <span className="font-bold">Satisium</span>
          </span>
        </div>
      </div>
    </header>
  )
}
