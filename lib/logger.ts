import { env } from "@/lib/env"

const isDev = () => env.NODE_ENV === "development"

export const logger = {
  error: (...args: unknown[]) => {
    if (isDev()) {
      console.error("[Satisium Ease]", ...args)
    }
  },
  warn: (...args: unknown[]) => {
    if (isDev()) {
      console.warn("[Satisium Ease]", ...args)
    }
  },
  info: (...args: unknown[]) => {
    if (isDev()) {
      console.info("[Satisium Ease]", ...args)
    }
  },
}
