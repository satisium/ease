import { z } from "zod"

/**
 * Zero-key rule (component-kit §2.5): EVERY variable is optional.
 * A fresh clone with an empty .env.local must boot, build and pass tests.
 * If you ever need to make one required, that is a product decision — not a starter one.
 */

const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_DOCS_LAYOUT: z.enum(["spatial", "three-pane"]).default("spatial"),
  NEXT_PUBLIC_APP_VERSION: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z
    .string()
    .url()
    .default("https://us.i.posthog.com"),
  NEXT_PUBLIC_GA_MEASUREMENT_ID: z.string().optional(),
  NEXT_PUBLIC_APP_ENV: z.string().optional(),
  NEXT_PUBLIC_CF_PAGES_BRANCH: z.string().optional(),
  NEXT_PUBLIC_BING_SITE_VERIFICATION: z.string().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  NEXT_PUBLIC_SPONSORS_ENABLED: z.enum(["true", "false"]).optional(),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
})

const serverSchema = z.object({
  GIT_TOKEN: z.string().optional(),
})

type ClientEnv = z.infer<typeof clientSchema>
type ServerEnv = z.infer<typeof serverSchema>
export type Env = ClientEnv & Partial<ServerEnv>

// Static property access only. Next.js inlines NEXT_PUBLIC_* at build time and cannot
// see values read through dynamic indexing (process.env[key]).
function readClientRaw() {
  return {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
    NEXT_PUBLIC_DOCS_LAYOUT: process.env.NEXT_PUBLIC_DOCS_LAYOUT || undefined,
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || undefined,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY || undefined,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST || undefined,
    NEXT_PUBLIC_GA_MEASUREMENT_ID:
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || undefined,
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV || undefined,
    NEXT_PUBLIC_CF_PAGES_BRANCH:
      process.env.NEXT_PUBLIC_CF_PAGES_BRANCH || undefined,
    NEXT_PUBLIC_BING_SITE_VERIFICATION:
      process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || undefined,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN || undefined,
    NEXT_PUBLIC_SPONSORS_ENABLED:
      process.env.NEXT_PUBLIC_SPONSORS_ENABLED || undefined,
    NODE_ENV: process.env.NODE_ENV || undefined,
  }
}

function parse<T extends z.ZodTypeAny>(
  schema: T,
  raw: unknown,
  scope: string
): z.infer<T> {
  const result = schema.safeParse(raw)
  if (result.success) return result.data

  const issues = result.error.issues
    .map((issue) => `  • ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n")
  const message = `Invalid ${scope} environment variables:\n${issues}\n\nSee .env.example — every variable is optional; only malformed values fail.`

  if (process.env.NODE_ENV === "production") {
    // Never crash a deploy over an analytics key — log and fall back to defaults.
    console.error(message)
    return schema.parse({}) as z.infer<T>
  }

  throw new Error(message)
}

function getClientEnv(): ClientEnv {
  return parse(clientSchema, readClientRaw(), "client")
}

function getServerEnv(): Partial<ServerEnv> {
  if (typeof window !== "undefined") return {}
  return parse(
    serverSchema,
    {
      GIT_TOKEN: process.env.GIT_TOKEN || undefined,
    },
    "server"
  )
}

export const env: Env = {
  get NEXT_PUBLIC_SITE_URL() {
    return getClientEnv().NEXT_PUBLIC_SITE_URL
  },
  get NEXT_PUBLIC_DOCS_LAYOUT() {
    return getClientEnv().NEXT_PUBLIC_DOCS_LAYOUT
  },
  get NEXT_PUBLIC_APP_VERSION() {
    return getClientEnv().NEXT_PUBLIC_APP_VERSION
  },
  get NEXT_PUBLIC_POSTHOG_KEY() {
    return getClientEnv().NEXT_PUBLIC_POSTHOG_KEY
  },
  get NEXT_PUBLIC_POSTHOG_HOST() {
    return getClientEnv().NEXT_PUBLIC_POSTHOG_HOST
  },
  get NEXT_PUBLIC_GA_MEASUREMENT_ID() {
    return getClientEnv().NEXT_PUBLIC_GA_MEASUREMENT_ID
  },
  get NEXT_PUBLIC_APP_ENV() {
    return getClientEnv().NEXT_PUBLIC_APP_ENV
  },
  get NEXT_PUBLIC_CF_PAGES_BRANCH() {
    return getClientEnv().NEXT_PUBLIC_CF_PAGES_BRANCH
  },
  get NEXT_PUBLIC_BING_SITE_VERIFICATION() {
    return getClientEnv().NEXT_PUBLIC_BING_SITE_VERIFICATION
  },
  get NEXT_PUBLIC_SENTRY_DSN() {
    return getClientEnv().NEXT_PUBLIC_SENTRY_DSN
  },
  get NEXT_PUBLIC_SPONSORS_ENABLED() {
    return getClientEnv().NEXT_PUBLIC_SPONSORS_ENABLED
  },
  get NODE_ENV() {
    return getClientEnv().NODE_ENV
  },
  get GIT_TOKEN() {
    return getServerEnv().GIT_TOKEN
  },
}

/** Feature switches — never gate UI on raw process.env. */
export const features = {
  get analytics() {
    return Boolean(env.NEXT_PUBLIC_POSTHOG_KEY)
  },
  get ga() {
    return Boolean(env.NEXT_PUBLIC_GA_MEASUREMENT_ID)
  },
  get errorTracking() {
    return Boolean(env.NEXT_PUBLIC_SENTRY_DSN)
  },
  get lastModified() {
    return Boolean(env.GIT_TOKEN)
  },
  get sponsors() {
    return env.NEXT_PUBLIC_SPONSORS_ENABLED === "true"
  },
} as const
