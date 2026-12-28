import posthog from "posthog-js"
import { PRODUCT } from "@/config/site"
import { hasConsent } from "@/lib/consent-utils"
import { env } from "@/lib/env"

const ANALYTICS_IDENTITY = {
  ecosystem: PRODUCT.ecosystem,
  group: PRODUCT.group,
  product_type: PRODUCT.type,
  app_id: PRODUCT.slug,
  app_name: PRODUCT.name,
  surface: PRODUCT.surface,
} as const

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export function isAnalyticsEnabled(
  nodeEnv: string | undefined = env.NODE_ENV,
  appEnv: string | undefined = env.NEXT_PUBLIC_APP_ENV,
  cfPagesBranch: string | undefined = env.NEXT_PUBLIC_CF_PAGES_BRANCH
): boolean {
  if (nodeEnv !== "production") return false
  if (cfPagesBranch && cfPagesBranch !== "main") return false
  if (appEnv && appEnv !== "production") return false
  return cfPagesBranch === "main" || appEnv === "production"
}

export function initGa4(
  measurementId: string,
  dimensions: Record<string, string>
): void {
  if (typeof window === "undefined" || !isAnalyticsEnabled()) return
  if (!measurementId) return

  window.dataLayer = window.dataLayer || []
  if (!window.gtag) {
    window.gtag = function gtag() {
      // gtag.js requires the Arguments object; plain rest-param Arrays are silently ignored.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments)
    }
  }

  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  })
  window.gtag("js", new Date())
  window.gtag("config", measurementId, {
    ...dimensions,
    send_page_view: true,
  })

  if (!document.getElementById("satisium-ga4-script")) {
    const script = document.createElement("script")
    script.id = "satisium-ga4-script"
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
    document.head.appendChild(script)
  }
}

export function updateGa4Consent(analyticsGranted: boolean): void {
  if (typeof window === "undefined" || !isAnalyticsEnabled()) return

  window.gtag?.("consent", "update", {
    analytics_storage: analyticsGranted ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  })
}

export function captureError(
  error: unknown,
  context?: Record<string, unknown>
): void {
  if (typeof window === "undefined" || !isAnalyticsEnabled()) return

  if (posthog.__loaded) {
    posthog.captureException(error, context)
  }
}

export async function trackEvent(
  eventName: string,
  properties?: Record<string, unknown>
) {
  if (typeof window === "undefined" || !isAnalyticsEnabled()) return
  if (!hasConsent()) return

  const enriched = {
    ...ANALYTICS_IDENTITY,
    ...properties,
  }

  if (env.NEXT_PUBLIC_POSTHOG_KEY) {
    posthog.capture(eventName, enriched)
  }

  if (env.NEXT_PUBLIC_GA_MEASUREMENT_ID && typeof window.gtag === "function") {
    window.gtag("event", eventName, enriched)
  }
}

export type AssetCopiedKind = "curve" | "share_url"

export function trackAssetCopied(params: {
  kind: AssetCopiedKind
  item_id: string
  format: string
  legacyEventName: "ease_curve_copied" | "ease_share_url_copied"
  legacyProps?: Record<string, unknown>
}): void {
  void trackEvent(params.legacyEventName, params.legacyProps)
  void trackEvent("asset_copied", {
    kind: params.kind,
    item_id: params.item_id,
    format: params.format,
  })
}

export function trackSponsorImpression(params: {
  sponsor_id: string
  slot_scope: string
  placement: string
}): void {
  void trackEvent("sponsor_impression", params)
}

export function trackSponsorClick(params: {
  sponsor_id: string
  slot_scope: string
  placement: string
  href: string
}): void {
  void trackEvent("sponsor_click", params)
}

export function trackProductCtaClicked(params: {
  from_app: string
  to_app: string
  placement: string
}): void {
  void trackEvent("product_cta_clicked", params)
}
