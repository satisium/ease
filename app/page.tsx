import type { Metadata } from "next"
import { StudioShell } from "@/components/studio/studio-shell"
import { EaseStoreProvider } from "@/hooks/use-ease-store"
import { PRODUCT } from "@/lib/config"
import { buildMetadata } from "@/lib/metadata"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = {
  ...buildMetadata({
    title: PRODUCT.defaultTitle,
    description: PRODUCT.description,
    path: ROUTES.home,
  }),
  title: { absolute: PRODUCT.defaultTitle },
}

export default function HomePage() {
  return (
    <div data-type-scope="app" data-motion-scope="app">
      <h1 className="sr-only">
        Ease — Cubic-Bezier &amp; Spring Physics Playground
      </h1>
      <EaseStoreProvider>
        <StudioShell />
      </EaseStoreProvider>
    </div>
  )
}
