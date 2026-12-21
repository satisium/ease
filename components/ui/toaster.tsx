"use client"

import { Toaster as Sonner } from "@/components/ui/sonner"

/** Mounted once in app/layout.tsx (§5.2). Brand-styled so toasts match the family. */
export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      closeButton
      toastOptions={{
        classNames: {
          toast: "rounded-xl bg-popover text-foreground surface-drop-xl",
          description: "text-muted-foreground",
          actionButton: "rounded-lg bg-primary text-primary-foreground",
          cancelButton: "rounded-lg bg-muted text-muted-foreground",
        },
      }}
    />
  )
}
