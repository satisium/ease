"use client"

import * as React from "react"
import {
  Hero,
  HeroTopBar,
  HeroCanvas,
  HeroDescription,
  HeroActions,
} from "@/components/home/hero"
import {
  LandingBox,
  LandingBoxContent,
  LandingBoxFooter,
} from "@/components/home/landing-box"
import packageJson from "@/package.json"
import { FooterVariant3 } from "@/components/home/footer"
import { env } from "@/lib/env"

const APP_VERSION = (
  env.NEXT_PUBLIC_APP_VERSION || packageJson.version
).replace(/^v/, "")

export interface MinimalLandingPageProps {
  className?: string
  hero?: React.ReactNode
}

export function MinimalLandingPage({
  className,
  hero,
}: MinimalLandingPageProps) {
  return (
    <LandingBox className={className}>
      <LandingBoxContent className="flex flex-col px-4 pt-5 pb-0 sm:px-8 sm:pt-8 sm:pb-0 md:px-10 md:pt-10">
        {hero ?? (
          <Hero>
            {/* Unit 1 (top): Grounded directly below TopBar — zero dead top band */}
            <HeroTopBar />
            <div className="mt-12 flex w-full flex-col items-center sm:mt-14 md:mt-16">
              <HeroCanvas
                text="ease.satisium.com"
                badgeText={`v${APP_VERSION}`}
              />
              <HeroDescription>
                Desktop-only easing visualizer to select, customize, compare,
                and export any curve.
              </HeroDescription>
            </div>

            {/* Unit 2 (bottom): Dock + Footer grouped tightly as ONE anchored pedestal */}
            <div className="mt-auto flex w-full flex-col items-center pt-10 pb-16 sm:pt-12 sm:pb-16">
              <HeroActions className="mt-0 sm:mt-0" />
              <LandingBoxFooter className="mt-6 sm:mt-7">
                <FooterVariant3 />
              </LandingBoxFooter>
            </div>
          </Hero>
        )}
      </LandingBoxContent>
    </LandingBox>
  )
}
