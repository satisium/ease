---
name: color
description: Always activate when styling backgrounds, text colors, borders, themes, dark/multi-mode panels, or inverted surfaces.
---

Before adding or editing any color styling:

1. Inspect `styles/color/color.generated.css` (or `src/styles/color/color.generated.css`) and `color.contract.json` for registered tokens, modes, and scopes. Read lines 1–15 manifest header only; never load a full `.generated.css` file.
2. Use ONLY registered semantic CSS variables (`var(--card)`, `var(--muted-foreground)`) or their mapped Tailwind classes (`bg-card`, `text-muted-foreground`, `border-border`).
3. Never write raw `#hex`, `rgb()`, `hsl()`, or `oklch()` literals, unregistered Tailwind color palettes (`bg-zinc-*`, `text-slate-*`), arbitrary brackets (`bg-[#...]`), bare opaque `bg-white`/`text-black`, or manual `dark:*` color overrides (e.g., `dark:bg-card`).
4. To invert a surface or switch themes locally, apply `data-color-mode="invert"` or a registered mode from the Manifest (`data-color-mode="sepia" | "dark" | "dim"`). Never duplicate styles with `dark:*` modifiers.
5. Respect scope boundaries strictly: never use `Scope "landing" ONLY` tokens (`hero-glow`) inside App UI (`src/app/(app)/**`, `src/components/app/**`) or `Scope "app" ONLY` tokens (`rail-bg`) inside Marketing pages.
6. After editing UI files, run `node scripts/check-design-contract.mjs` and fix every reported violation before finishing.
