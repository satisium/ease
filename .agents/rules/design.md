---
trigger: model_decision
description: "Apply whenever styling components, editing CSS, choosing colors/typography, or building animations and layouts."
---

# Design Director — Quiet Precision

## 1. Config-First Authority

- `design-system/*.config.ts` is the **only** source of truth for visual tokens, typography, prose, motion, and surfaces.
- Never hardcode token values in prose, skills, or components, and never hand-edit compiled files under `src/styles/`.
- Always read the live Contract Manifest (first 20 lines of the compiled stylesheet) or `design-system/*.config.ts` before authoring UI.

## 2. System Routing Table (Follow These Paths)

| Domain           | Source Config                     | Compiled Manifest & Sidecar                                                             | Skill                                     | Verify Gate                                                      |
| :--------------- | :-------------------------------- | :-------------------------------------------------------------------------------------- | :---------------------------------------- | :--------------------------------------------------------------- |
| **Master**       | `design-system/*.config.ts`       | All `src/styles/*` manifests                                                            | `.agents/skills/design-contract/SKILL.md` | `node scripts/check-design-contract.mjs`                         |
| **Color**        | `design-system/color.config.ts`   | `src/styles/color/color.generated.css`, `color.contract.json`                           | `.agents/skills/color/SKILL.md`           | `pnpm design:check` + `pnpm test`                                |
| **Type & Prose** | `design-system/type.config.ts`    | `src/styles/type/type.generated.css`, `type.contract.json`, `src/styles/typeset.css`    | `.agents/skills/typography/SKILL.md`      | `pnpm typeset:check` + `node scripts/check-design-contract.mjs`  |
| **Motion**       | `design-system/motion.config.ts`  | `src/styles/motion/motion.generated.css`, `motion.generated.ts`, `motion.contract.json` | `.agents/skills/motion/SKILL.md`          | `node scripts/check-design-contract.mjs`                         |
| **Surface**      | `design-system/surface.config.ts` | `src/styles/surface/surface.generated.css`, `surface.contract.json`                     | `.agents/skills/surface/SKILL.md`         | `pnpm surface:check` + `pnpm verify:surface`                     |
| **Porting**      | —                                 | All 4 sockets                                                                           | `.agents/skills/ui-port/SKILL.md`         | `node scripts/check-design-contract.mjs` + `pnpm verify:surface` |

## 3. House Visual Language & Grammar

- **Minimalist & achromatic baseline:** keep interfaces quiet and monochrome; reserve brand accent tokens strictly for brand attribution and surgical focal highlights, never generic primary actions.
- **Inverted focal actions:** primary CTAs and active states use high-contrast monochrome inversion (`primary` / `primary-foreground`).
- **Tonal stepping over borders:** separate surfaces using luminance steps (`background`, `muted`, `card`, `secondary`, `accent`) rather than border strokes.
- **Mode-aware elevation:** avoid default box-shadows; use registered mode-aware elevation utilities only for floating layers (`tooltip`, `popover`, `dialog`, `sheet`, menus).
- **Concentric squircle geometry:** derive outer and inner corner radii from the surface anchor so nested shapes sit flush; reserve circular rounding strictly for true circles, dots, and spinners.
- **Instrument typography:** keep UI copy compact, normal-case (never `uppercase` UI chrome), and hierarchy-driven by weight and muted contrast, with `tabular-nums` on telemetry and metrics.
- **MDX separation:** long-form Markdown renders inside `.typeset` prose; embedded interactive widgets restore UI typography via `data-type-resume`.
- **Modular workspace symmetry:** studio and docs shells share a multi-column gapped-block layout with top-left brand attribution and quiet bottom-right metadata.
- **Interruptible motion:** silence is default; prefer CSS utilities for state flips and `motion/react` for spatial/gesture choreography, honoring `prefers-reduced-motion` everywhere.
- **UI stack:** `@base-ui/react` (`render` prop, never `asChild`) and `@hugeicons/react`.

## 4. Monetization & Sponsorships

- Programmatic display ad networks (e.g., Google AdSense, Carbon) and third-party ad trackers are permanently banned.
- House and partner cross-promotion stays static, minimal, and env-gated.
