import { SatisiumLogo } from "@/components/satisium-logo"
import { LEGAL } from "@/lib/legal"

export function LegalFooter() {
  return (
    <footer className="mt-16 pt-8 text-muted-foreground">
      <div
        data-type-role="body-xs"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-2">
          <SatisiumLogo
            size={18}
            largeFill="var(--brand)"
            midFill="var(--brand)"
            smallFill="var(--brand)"
            aria-hidden="true"
          />
          <span className="font-semibold text-foreground">Satisium</span>
          <span>&bull; Operated independently in {LEGAL.jurisdiction}</span>
        </div>
        <p>
          Questions? Contact{" "}
          <a
            href={`mailto:${LEGAL.contactEmail}`}
            className="text-foreground underline underline-offset-4 hover:text-muted-foreground"
          >
            {LEGAL.contactEmail}
          </a>
        </p>
      </div>
    </footer>
  )
}
