"use client"

import { Button } from "@/components/ui/button"
import { useConsent } from "@/lib/consent"

export function LegalConsentControl() {
  const { status, isInitialized, accept, decline, reset } = useConsent()

  const statusLabel = !isInitialized
    ? "Checking..."
    : status === "accepted"
      ? "Accepted"
      : status === "declined"
        ? "Declined"
        : "Not set"

  return (
    <section
      aria-label="Analytics preference control"
      className="mt-10 flex flex-col gap-4 rounded-xl bg-muted p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="space-y-1">
        <p data-type-role="label" className="text-foreground">
          Analytics preference: {statusLabel}
        </p>
        <p data-type-role="body-sm" className="text-muted-foreground">
          Stored only in your browser under{" "}
          <code>satisium-analytics-consent</code>. Resetting re-opens the
          consent prompt immediately.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isInitialized && status !== "pending" ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            className="bg-background text-foreground hover:bg-secondary"
          >
            Reset preference
          </Button>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={decline}>
              Decline
            </Button>
            <Button size="sm" onClick={accept}>
              Accept
            </Button>
          </>
        )}
      </div>
    </section>
  )
}
