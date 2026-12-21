export default {
  // 1. Core geometry (only `radius` is required; steps are overrideable)
  radius: "0.625rem",
  radiusSteps: {
    sm: "-4px",
    md: "-2px",
    lg: "0px",
    xl: "+4px",
    "2xl": "+8px",
    "3xl": "+14px",
  },
  cornerShape: "superellipse(1.35)",

  // 2. Elevation (mode-aware; zero bytes emitted if mode === "none")
  elevation: {
    mode: "drop",
    darkMode: "none",
    zeroDefaultShadows: true,
    scale: {
      xs: { offset: "0 1px 1px", lightAlpha: 0.05, darkAlpha: 0.35 },
      sm: { offset: "0 1px 2px", lightAlpha: 0.15, darkAlpha: 0.45 },
      md: { offset: "0 3px 3px", lightAlpha: 0.12, darkAlpha: 0.5 },
      lg: { offset: "0 4px 4px", lightAlpha: 0.15, darkAlpha: 0.55 },
      xl: { offset: "0 9px 7px", lightAlpha: 0.1, darkAlpha: 0.6 },
      "2xl": { offset: "0 25px 25px", lightAlpha: 0.15, darkAlpha: 0.65 },
    },
    // App-authored named optical shadows (never baked into the universal compiler)
    custom: {
      fold: {
        light:
          "0 -12px 32px -4px oklch(0 0 0 / 0.22), 0 -4px 12px -2px oklch(0 0 0 / 0.12), inset 0 -2px 3px oklch(0 0 0 / 0.15)",
        dark: "0 -16px 40px -4px oklch(0 0 0 / 0.65), 0 -6px 16px -2px oklch(0 0 0 / 0.45), inset 0 -2px 3px oklch(0 0 0 / 0.25)",
      },
    },
  },

  // 3. Opt-in glass, stacking layers, and native scrollbar chrome
  glass: {
    blur: {
      xs: "4px",
      sm: "8px",
      md: "12px",
      lg: "24px",
      xl: "64px",
    },
    edgeFade: {
      default: "8px",
      muted: "6px",
    },
  },
  layers: {
    base: 0,
    raised: 10,
    sticky: 20,
    overlay: 40,
    popover: 50,
    modal: 60,
    toast: 70,
    tooltip: 80,
    skip: 100,
  },
  scrollbar: {
    width: "6px",
    radius: "sm",
    track: "transparent",
  },

  // 4. Border policy
  borders: {
    default: "none",
    severity: "warning",
    width: "1px",
  },

  // 5. Optional semantic surface roles (mirrors type roles & motion intents)
  roles: {
    tooltip: { radius: "md", elevation: "md" },
    popover: { radius: "xl", elevation: "xl" },
    dialog: { radius: "2xl", elevation: "2xl", blur: "xs" },
    sheet: { radius: "2xl", elevation: "2xl", blur: "xs" },
  },

  // 6. Adapters, scopes & ignores
  adapters: {
    tailwindV4: true,
  },
  scopes: {
    app: {
      paths: ["app/app/**", "components/studio/**", "components/app/**"],
    },
    landing: {
      paths: ["app/page.tsx", "components/home/**"],
    },
    docs: {
      paths: [
        "app/(legal)/**",
        "components/docs/**",
        "components/mdx/**",
        "components/mdx-components.tsx",
      ],
    },
  },
  ignorePaths: [
    "**/emails/**",
    "**/opengraph-image.*",
    "**/*.test.*",
    "design-system/**",
    "styles/surface/**",
    "src/styles/surface/**",
    "styles/surface.css",
    "src/styles/surface.css",
  ],
}
