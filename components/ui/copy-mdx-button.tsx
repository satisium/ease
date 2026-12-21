"use client"

import { Button } from "@/components/ui/button"
import { useCopy } from "@/hooks/use-copy"
import { motionSprings } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { CheckmarkBadge03Icon, Copy01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { AnimatePresence, motion } from "motion/react"

export interface CopyMdxButtonProps {
  rawMdx: string
  className?: string
}

export function CopyMdxButton({ rawMdx, className }: CopyMdxButtonProps) {
  const { copied, copy } = useCopy({ label: "MDX copied" })

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => copy(rawMdx)}
      disabled={!rawMdx}
      title="Copy MDX"
      aria-label="Copy MDX to clipboard"
      data-type-role="body-xs"
      className={cn(
        "h-8 gap-1.5 rounded-lg bg-secondary px-2.5 font-medium text-foreground motion-instant hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className
      )}
    >
      <div className="flex size-3.5 items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.div
              key="check"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={motionSprings.snappy}
            >
              <HugeiconsIcon
                icon={CheckmarkBadge03Icon}
                className="size-3.5 text-status-success"
                aria-hidden="true"
              />
            </motion.div>
          ) : (
            <motion.div
              key="copy"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={motionSprings.snappy}
            >
              <HugeiconsIcon
                icon={Copy01Icon}
                className="size-3.5 text-muted-foreground motion-instant group-hover:text-foreground"
                aria-hidden="true"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <span
        className={cn(
          "motion-instant",
          copied ? "text-status-success" : "text-foreground"
        )}
      >
        {copied ? "Copied!" : "Copy MDX"}
      </span>
    </Button>
  )
}
