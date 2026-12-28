"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { AUTHOR, PROJECT } from "@/config/site"

export interface FooterVariant3Props extends React.HTMLAttributes<HTMLElement> {
  creatorName?: string
  creatorUrl?: string
  brandName?: string
  brandUrl?: string
  sourceUrl?: string
  showSource?: boolean
}

export function FooterVariant3({
  className,
  creatorName = AUTHOR.name,
  creatorUrl = AUTHOR.x,
  brandName = "SATISIUM",
  brandUrl = "https://satisium.com",
  sourceUrl = PROJECT.github,
  showSource = true,
  children,
  ...props
}: FooterVariant3Props) {
  return (
    <footer
      role="contentinfo"
      aria-label="Site Footer"
      className={cn(
        "relative flex w-full flex-col items-center justify-center px-4 text-center select-none",
        className
      )}
      {...props}
    >
      <p
        data-type-role="caption"
        className="max-w-xs text-center text-balance text-muted-foreground sm:max-w-xl"
      >
        {children ?? (
          <>
            Built by{" "}
            <a
              href={creatorUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-foreground underline-offset-4 motion-instant hover:underline focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
            >
              {creatorName}
            </a>
            {brandName ? (
              <>
                {" "}
                at{" "}
                <a
                  href={brandUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-foreground underline-offset-4 motion-instant hover:underline focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {brandName}
                </a>
              </>
            ) : null}
            .{" "}
            {showSource && sourceUrl ? (
              <>
                Source on{" "}
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-foreground underline-offset-4 motion-instant hover:underline focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                >
                  GitHub
                </a>
                .
              </>
            ) : null}
          </>
        )}
      </p>
    </footer>
  )
}

export const MinimalFooter = FooterVariant3
export const ToolFooter = FooterVariant3
