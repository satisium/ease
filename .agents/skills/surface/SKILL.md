---
name: surface
description: Always activate when styling shapes, corner radii, borders, elevation/drop-shadows, glass/backdrop blur, z-index stacking, or panel spacing.
---

Before adding or editing any surface geometry, elevation, blur, or stacking:

1. Read `design-system/surface.config.ts`, `styles/surface/surface.generated.css` (or `src/styles/surface/surface.generated.css`), and `surface.contract.json` for enabled modules, elevation mode, border policy, and registered `.surface-*` utilities. Read lines 1–15 manifest header only; never load a full `.generated.css` file.
2. Follow the configured border policy (`borders.default` in `surface.contract.json`): separate surfaces with tonal contrast rather than border strokes; annotate intentional structural or a11y borders with `// surface-engine-ignore: <reason>`.
3. Follow the configured elevation mode: never use disabled box-shadow utilities, arbitrary `shadow-[...]` brackets, or manual `dark:drop-shadow-none` overrides. Use registered `.surface-drop-*` (or custom `--surface-shadow-*`) tokens for floating surfaces, and `// surface-engine-ignore: <reason>` only for intentional always-on optical shadows.
4. Keep corner radii on the derived `--surface-radius-*` ladder (`rounded-*`) and maintain concentric outer/inner proportions (`inner = outer - padding`). Never write `rounded-[*]` brackets or use `rounded-full` on buttons, badges, or cards (true circles, dots, spinners, and scrollbar thumbs only).
5. Use registered `.surface-glass-*`, `.progressive-blur-*`, and `.surface-z-*` utilities (plus native Tailwind grid/spacing) instead of raw `backdrop-blur-*`, arbitrary `z-[...]`, or spacing brackets (`p-[*]`, `gap-[*]`).
6. After editing UI files, run `node scripts/check-design-contract.mjs` and fix every reported violation before finishing.
