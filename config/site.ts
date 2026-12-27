/**
 * Centralized Site and Brand Configuration
 *
 * Single source of truth for product branding, author information,
 * repository links, social profiles, and legal metadata.
 */

import { env } from "@/lib/env"

export const SITE_URL =
  env.NEXT_PUBLIC_SITE_URL ||
  (env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://ease.satisium.com")

export const isDevelopment = env.NODE_ENV === "development"

export type EcosystemPillar = "design" | "labs"

export type ProductGroup =
  "org" | "plan" | "design" | "build" | "market-media" | "talent"

export type ProductType =
  | "hub"
  | "saas"
  | "studio"
  | "library"
  | "devtool"
  | "cli"
  | "marketplace"
  | "directory"

export type ProductSurface = "web" | "docs" | "cli"

export interface SitelinkItem {
  name: string
  description: string
  path: string
}

export interface FAQItem {
  question: string
  answer: string
}

export interface ProductConfig {
  name: string
  shortName: string
  slug: string
  ecosystem: "satisium"
  pillar: EcosystemPillar
  group: ProductGroup
  type: ProductType
  surface: ProductSurface
  titleTemplate: string
  defaultTitle: string
  description: string
  applicationCategory: string
  sitelinks?: readonly SitelinkItem[]
  faqs?: readonly FAQItem[]
}

/** Single source of truth for product branding & taxonomy. */
export const PRODUCT: ProductConfig = {
  name: "Ease",
  shortName: "Ease",
  slug: "ease",
  ecosystem: "satisium",
  pillar: "design",
  group: "design",
  type: "devtool",
  surface: "web",
  titleTemplate: "%s | Ease",
  defaultTitle: "Ease — Cubic-Bezier & Spring Playground | Satisium",
  description:
    "Preview, modify, compare, and export cubic-bezier curves and spring physics to CSS linear(), Tailwind v4, Motion & GSAP. Free tool by Satisium.",
  applicationCategory: "DeveloperApplication",
  sitelinks: [
    {
      name: "Ease App",
      description:
        "Interactive motion curve editor and analytical spring physics workstation.",
      path: "/",
    },
    {
      name: "Privacy Policy",
      description: "Data privacy commitment and local-first architecture.",
      path: "/privacy",
    },
    {
      name: "Terms of Service",
      description: "Open-source MIT terms and usage guidelines.",
      path: "/terms",
    },
    {
      name: "Cookie Policy",
      description: "Cookie usage, consent controls, and analytics practices.",
      path: "/cookies",
    },
  ],
  faqs: [
    {
      question: "What is Ease?",
      answer:
        "Ease is an interactive cubic-bezier and spring physics studio for design engineers. It lets you visually craft, inspect, and fine-tune motion curves, then export production-ready code for CSS, Tailwind, GSAP, and Motion.",
    },
    {
      question: "How does Ease calculate spring physics?",
      answer:
        "Ease solves analytical spring differential equations using mass, stiffness, damping, and initial velocity. It exports precision linear easing approximations and native animation parameters for web motion frameworks.",
    },
    {
      question: "Can I export curves to CSS or Motion?",
      answer:
        "Yes. Ease generates one-click export code formatted for native CSS cubic-bezier, CSS linear() spring approximations, Tailwind config keyframes, GSAP CustomEase, and Motion transition springs.",
    },
  ],
}

/**
 * The two docs shells:
 *   spatial    — the signature Satisium card-shift layout
 *   three-pane — borderless sidebar | article | optional third rail
 */
export const DOCS_LAYOUT_VARIANTS = ["spatial", "three-pane"] as const

export type DocsLayoutVariant = (typeof DOCS_LAYOUT_VARIANTS)[number]

/**
 * Which docs shell to render. Set NEXT_PUBLIC_DOCS_LAYOUT in `.env.local`.
 */
export const DOCS_LAYOUT: DocsLayoutVariant =
  DOCS_LAYOUT_VARIANTS.find(
    (variant) => variant === env.NEXT_PUBLIC_DOCS_LAYOUT
  ) ?? "three-pane"

export type SocialPlatform =
  | "x"
  | "threads"
  | "github"
  | "discord"
  | "instagram"
  | "youtube"
  | "linkedin"
  | "website"

export interface SocialLink {
  platform: SocialPlatform
  href: string
  label: string
  ariaLabel: string
}

export const PROJECT = {
  name: "Ease",
  x: "https://x.com/satisium",
  threads: "https://www.threads.com/@satisium",
  github: "https://github.com/satisium/ease",
  discord: "https://discord.gg/hKz3jqAnAj",
  instagram: "https://www.instagram.com/satisium/",
} as const

export const AUTHOR = {
  name: "Satishkumar",
  x: "https://x.com/iamsatish4564",
  github: "https://github.com/satishkumarsajjan",
  discord: "https://discord.gg/hKz3jqAnAj",
} as const

/**
 * owner/repo in "owner/name" form.
 */
export const REPO = "satisium/ease"

export const FOOTER_SOCIALS: SocialLink[] = [
  {
    platform: "x",
    href: PROJECT.x,
    label: "X",
    ariaLabel: `${PROJECT.name} on X`,
  },
  {
    platform: "threads",
    href: PROJECT.threads,
    label: "Threads",
    ariaLabel: `${PROJECT.name} on Threads`,
  },
  {
    platform: "instagram",
    href: PROJECT.instagram,
    label: "Instagram",
    ariaLabel: `${PROJECT.name} on Instagram`,
  },
  {
    platform: "github",
    href: PROJECT.github,
    label: "GitHub",
    ariaLabel: `${PROJECT.name} on GitHub`,
  },
  {
    platform: "discord",
    href: PROJECT.discord,
    label: "Discord",
    ariaLabel: `${PROJECT.name} Discord`,
  },
]

export const AUTHOR_SOCIALS: SocialLink[] = [
  {
    platform: "x",
    href: AUTHOR.x,
    label: "X",
    ariaLabel: `${AUTHOR.name} on X`,
  },
  {
    platform: "github",
    href: AUTHOR.github,
    label: "GitHub",
    ariaLabel: `${AUTHOR.name} on GitHub`,
  },
]

export const TWITTER_CREATOR = "@iamsatish4564"

export const ORGANIZATION_SAME_AS = [
  "https://satisium.com",
  PROJECT.x,
  PROJECT.threads,
  PROJECT.instagram,
  "https://github.com/satisium",
  PROJECT.discord,
] as const

export const LEGAL = {
  company: "SATISIUM",
  product: "Ease",
  contactEmail: "legal@satisium.com",
  jurisdiction: "India",
  updated: "2026-12-28",
} as const
