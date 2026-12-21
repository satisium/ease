"use client"

import { useEffect } from "react"
import { logger } from "@/lib/logger"

interface RootErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: RootErrorProps) {
  useEffect(() => {
    logger.error("Global crash caught by GlobalErrorBoundary:", error)
  }, [error])

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
          <div className="max-w-md space-y-2">
            <h2 className="text-foreground">Something went wrong</h2>
            <p data-type-role="body-sm" className="text-muted-foreground">
              {error.message || "An unexpected error occurred."}
            </p>
          </div>
          <button
            type="button"
            data-type-role="label"
            onClick={reset}
            className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground motion-instant"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
