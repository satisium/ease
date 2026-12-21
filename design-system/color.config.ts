export default {
  standard: "shadcn",
  baseScope: "app",
  packs: ["scrim"],
  adapters: {
    tailwindV4: {
      enabled: true,
      allowBlackWhiteScrims: false,
    },
  },
  modes: {
    light: { scheme: "light", default: true, invertTo: "dark" },
    dark: { scheme: "dark", invertTo: "light" },
  },
  tokens: {
    background: {
      light: "oklch(0.992 0 0)",
      dark: "oklch(0.118 0 0)",
    },
    foreground: {
      light: "oklch(0.145 0 0)",
      dark: "oklch(0.965 0 0)",
    },
    card: {
      light: "oklch(0.992 0 0)",
      dark: "oklch(0.185 0 0)",
    },
    "card-foreground": { alias: "foreground" },
    popover: {
      light: "oklch(0.992 0 0)",
      dark: "oklch(0.195 0 0)",
    },
    "popover-foreground": { alias: "foreground" },
    primary: {
      light: "oklch(0.180 0 0)",
      dark: "oklch(0.965 0 0)",
    },
    "primary-foreground": {
      light: "oklch(0.985 0 0)",
      dark: "oklch(0.145 0 0)",
    },
    secondary: {
      light: "oklch(0.954 0 0)",
      dark: "oklch(0.205 0 0)",
    },
    "secondary-foreground": { alias: "foreground" },
    muted: {
      light: "oklch(0.936 0 0)",
      dark: "oklch(0.155 0 0)",
    },
    "muted-foreground": {
      light: "oklch(0.440 0 0)",
      dark: "oklch(0.765 0 0)",
    },
    accent: {
      light: "oklch(0.918 0 0)",
      dark: "oklch(0.235 0 0)",
    },
    "accent-foreground": { alias: "foreground" },
    destructive: {
      light: "oklch(0.500 0.195 27.325)",
      dark: "oklch(0.590 0.190 25.331)",
    },
    "destructive-foreground": {
      light: "oklch(0.985 0 0)",
      dark: "oklch(1.0 0 0)",
    },
    border: {
      light: "oklch(0.895 0 0)",
      dark: "oklch(0.255 0 0)",
    },
    input: { alias: "border" },
    ring: { alias: "primary" },
    brand: {
      light: "oklch(0.6404 0.2153 35.9003)",
      dark: "oklch(0.6404 0.2153 35.9003)",
    },
    "brand-foreground": {
      light: "oklch(0.985 0 0)",
      dark: "oklch(0.985 0 0)",
    },
    "brand-group": {
      light: "oklch(0.6358 0.1982 293.6891)",
      dark: "oklch(0.6358 0.1982 293.6891)",
    },
    "brand-group-foreground": {
      light: "oklch(0.145 0 0)",
      dark: "oklch(0.145 0 0)",
    },
    "brand-product": {
      light: "oklch(0.7400 0.1500 80.0000)",
      dark: "oklch(0.8411 0.1336 85.6044)",
    },
    "brand-product-foreground": {
      light: "oklch(0.145 0 0)",
      dark: "oklch(0.145 0 0)",
    },
    overlay: {
      light: "oklch(0.145 0 0 / 0.2)",
      dark: "oklch(0 0 0 / 0.55)",
    },
    "status-success": {
      light: "oklch(0.60 0.135 155)",
      dark: "oklch(0.72 0.145 155)",
    },
    "status-success-soft": {
      light: "oklch(0.950 0.025 155)",
      dark: "oklch(0.220 0.035 155)",
    },
    "status-success-foreground": {
      light: "oklch(0.420 0.085 155)",
      dark: "oklch(0.760 0.120 155)",
    },
    "status-info": {
      light: "oklch(0.58 0.17 255)",
      dark: "oklch(0.68 0.16 255)",
    },
    "status-info-soft": {
      light: "oklch(0.945 0.025 255)",
      dark: "oklch(0.220 0.040 255)",
    },
    "status-info-foreground": {
      light: "oklch(0.430 0.135 255)",
      dark: "oklch(0.760 0.115 255)",
    },
    "status-warning": {
      light: "oklch(0.620 0.125 72)",
      dark: "oklch(0.78 0.14 75)",
    },
    "status-warning-soft": {
      light: "oklch(0.955 0.032 80)",
      dark: "oklch(0.225 0.035 80)",
    },
    "status-warning-foreground": {
      light: "oklch(0.460 0.085 72)",
      dark: "oklch(0.800 0.125 80)",
    },
    "status-danger-soft": {
      light: "oklch(0.945 0.018 25)",
      dark: "oklch(0.220 0.040 25)",
    },
    "status-danger-foreground": {
      light: "oklch(0.460 0.145 25)",
      dark: "oklch(0.740 0.130 25)",
    },
    sidebar: {
      light: "oklch(0.992 0 0)",
      dark: "oklch(0.118 0 0)",
    },
    "sidebar-foreground": { alias: "foreground" },
    "sidebar-border": { alias: "border" },
    "sidebar-accent": {
      light: "oklch(0.942 0 0)",
      dark: "oklch(0.205 0 0)",
    },
    "sidebar-accent-foreground": { alias: "foreground" },
    "sidebar-primary": { alias: "primary" },
    "sidebar-primary-foreground": { alias: "primary-foreground" },
    "sidebar-ring": { alias: "ring" },
    "chart-1": { alias: "brand" },
    "chart-2": {
      light: "oklch(0.8231 0.0995 30.7543)",
      dark: "oklch(0.8565 0.1745 94.9076)",
    },
    "chart-3": {
      light: "oklch(0.7336 0.1758 50.5517)",
      dark: "oklch(0.8077 0.1035 19.5706)",
    },
    "chart-4": {
      light: "oklch(0.5828 0.1809 259.7276)",
      dark: "oklch(0.6691 0.1569 260.1063)",
    },
    "chart-5": {
      light: "oklch(0.84 0.11 84.7452)",
      dark: "oklch(0.84 0.11 84.7452)",
    },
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
    "**/api/og/**",
    "**/*.test.*",
    "design-system/**",
    "styles/color/color.generated.*",
    "src/styles/color/color.generated.*",
    "styles/surface.css",
    "src/styles/surface.css",
    "styles/app-chrome.css",
    "src/styles/app-chrome.css",
  ],
}
