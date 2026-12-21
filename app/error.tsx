"use client"

import { useEffect } from "react"
import { logger } from "@/lib/logger"

interface AppErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: AppErrorProps) {
  useEffect(() => {
    logger.error("App error caught by ErrorBoundary:", error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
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
  )
}
