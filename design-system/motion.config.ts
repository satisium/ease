export default {
  baseScope: "app",
  exitRatio: 0.72,
  reducedDurationMs: 120,
  staggerStepMs: 35,
  staggerCap: 6,
  adapters: {
    tailwindV4: true,
    overlays: ["radix", "base-ui", "popover"],
    viewTransitions: false,
    waapi: false,
  },
  springs: {
    snappy: { stiffness: 460, damping: 34, mass: 0.8 },
    smooth: { stiffness: 300, damping: 32, mass: 1 },
    drawer: { stiffness: 320, damping: 36, mass: 1 },
  },
  curves: {
    out: [0.16, 1, 0.3, 1],
    inOut: [0.4, 0, 0.2, 1],
    sheet: [0.32, 0.72, 0, 1],
    cinematic: [0.65, 0, 0.076, 1],
  },
  intents: {
    instant: { durationMs: 120, curve: "out" },
    micro: { durationMs: 180, curve: "out", pressScale: 0.97 },
    surface: { spring: "snappy", scale: 0.96, distancePx: 0 },
    overlay: { spring: "smooth" },
    drawer: { spring: "drawer" },
    layout: { spring: "snappy" },
    panel: { flankMs: 380, collapseMs: 420, stageMs: 460, curve: "sheet" },
  },
  scopes: {
    app: {
      paths: ["app/app/**", "components/studio/**", "components/app/**"],
    },
    landing: {
      paths: ["app/page.tsx", "components/home/**"],
      springs: {
        smooth: { stiffness: 250, damping: 30, mass: 1 },
      },
      exclusiveIntents: {
        hero: {
          durationMs: 360,
          curve: "out",
          distancePx: 14,
          mode: "css-ssr-keyframes",
        },
        reveal: { spring: "smooth", distancePx: 12, mode: "viewport-reveal" },
      },
    },
    docs: {
      paths: [
        "app/(legal)/**",
        "components/docs/**",
        "components/mdx-components.tsx",
      ],
      springs: {
        snappy: { stiffness: 380, damping: 36, mass: 1 },
        smooth: { stiffness: 260, damping: 32, mass: 1 },
      },
    },
  },
  ignorePaths: [
    "**/emails/**",
    "**/opengraph-image.*",
    "**/*.test.*",
    "design-system/**",
    "styles/motion/motion.generated.*",
    "src/styles/motion/motion.generated.*",
    "styles/app-chrome.css",
    "src/styles/app-chrome.css",
    "core/presets/**",
  ],
}
