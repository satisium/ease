import { ArrowLeft02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { ROUTES } from "@/lib/routes"

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-xl bg-secondary px-3 py-1 surface-glass-md">
          <span className="relative flex h-1.5 w-1.5 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-muted-foreground" />
            <span className="relative inline-flex size-1.5 rounded-full bg-muted-foreground" />
          </span>
          <span
            data-type-role="eyebrow"
            className="text-muted-foreground tabular-nums"
          >
            404 Error
          </span>
        </div>

        <h1 className="text-foreground">Page not found</h1>

        <p className="mt-4 max-w-sm text-muted-foreground">
          The page you are looking for doesn&apos;t exist, has been moved, or is
          temporarily unavailable.
        </p>

        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href={ROUTES.home}
            className="group relative flex h-10 motion-press items-center gap-2 overflow-hidden rounded-full bg-foreground px-6 font-medium text-background motion-micro focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              className="size-4 motion-micro group-hover:-translate-x-1"
            />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
