"use client"

import Link from "next/link"
import { useConsent } from "@/lib/consent"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/routes"

export function ConsentBanner() {
  const { status, isInitialized, accept, decline } = useConsent()

  // Wait until we've checked localStorage to prevent a flash on refresh.
  // If initialized and not pending, render nothing.
  if (!isInitialized || status !== "pending") return null

  return (
    <div
      role="region"
      aria-label="Analytics consent"
      className="fixed inset-x-4 bottom-4 surface-z-popover rounded-xl bg-popover p-4 text-popover-foreground surface-drop-2xl sm:right-auto sm:w-full sm:max-w-sm"
    >
      <p data-type-role="body-sm" className="text-muted-foreground">
        We use privacy-friendly analytics to improve Ease. No personal data is
        sold or shared. Review our{" "}
        <Link
          href={ROUTES.privacy}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline underline-offset-4 hover:text-muted-foreground"
        >
          privacy policy
        </Link>
        .
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={decline}>
          Decline
        </Button>
        <Button size="sm" onClick={accept}>
          Accept
        </Button>
      </div>
    </div>
  )
}
