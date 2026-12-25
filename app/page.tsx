import type { Metadata } from "next"
import { StudioShell } from "@/components/studio/studio-shell"
import { EaseStoreProvider } from "@/hooks/use-ease-store"
import { PRODUCT } from "@/lib/config"
import { buildMetadata } from "@/lib/metadata"
import { ROUTES } from "@/lib/routes"

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Ease | Satisium",
    description: `The ${PRODUCT.name} motion curve & spring physics studio.`,
    path: ROUTES.home,
  }),
  title: { absolute: "Ease | Satisium" },
}

export default function HomePage() {
  return (
    <div data-type-scope="app" data-motion-scope="app">
      <EaseStoreProvider>
        <StudioShell />
      </EaseStoreProvider>
    </div>
  )
}
