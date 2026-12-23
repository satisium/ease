// components/analytics-provider.tsx
"use client"

import posthog from "posthog-js"
import { PostHogProvider } from "posthog-js/react"
import { useEffect } from "react"
import { useConsent } from "@/lib/consent"
import { hasConsent } from "@/lib/consent-utils"
import { isAnalyticsEnabled } from "@/lib/analytics"
import { PRODUCT } from "@/lib/config"
import { env } from "@/lib/env"

export function CSPostHogProvider({ children }: { children: React.ReactNode }) {
  const { status } = useConsent()

  useEffect(() => {
    if (!isAnalyticsEnabled()) return

    if (status === "accepted" || hasConsent()) {
      const posthogKey = env.NEXT_PUBLIC_POSTHOG_KEY

      if (posthogKey) {
        posthog.init(posthogKey, {
          api_host: env.NEXT_PUBLIC_POSTHOG_HOST,
          ui_host: "https://us.posthog.com",
          capture_pageview: false,
          capture_pageleave: true,
          capture_exceptions: true,
          person_profiles: "identified_only",
          disable_session_recording: true,
          // ✨ 1. ANCHOR COOKIE TO ROOT DOMAIN
          cross_subdomain_cookie: true,
        })

        // ✨ 2. ECOSYSTEM ADR-020 6-KEY TAXONOMY SUPER-PROPERTIES
        posthog.register({
          ecosystem: PRODUCT.ecosystem,
          group: PRODUCT.group,
          product_type: PRODUCT.type,
          app_id: PRODUCT.slug,
          app_name: PRODUCT.name,
          surface: PRODUCT.surface,
        })
      }
    } else {
      posthog.opt_out_capturing()
    }
  }, [status])

  return <PostHogProvider client={posthog}>{children}</PostHogProvider>
}
