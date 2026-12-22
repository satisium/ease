---
name: design-contract
description: Always activate before building, editing, or reviewing UI styles, components, layouts, themes, typography, or animations.
---

Before editing any UI code in this repository:

1. Check which sockets are installed by inspecting the Contract Manifest and companion machine-readable sidecar (`*.contract.json`) under `styles/` or `src/styles/`. Read lines 1–15 manifest header only; never load a full `.generated.css` file.
   - `color/color.generated.css` & `color/color.contract.json`
   - `type/type.generated.css` & `type/type.contract.json`
   - `motion/motion.generated.css` & `motion/motion.contract.json`
   - `surface/surface.generated.css` & `surface/surface.contract.json`
2. Never hand-edit compiled `*.generated.*` or `*.contract.json` files directly; change tokens by editing source `*.config.ts` files and recompiling, or by swapping a preset pack through the registry.
3. Follow the installed socket skills (`color`, `typography`, `motion`, `surface`, `ui-port`) strictly. Never invent raw color literals, unregistered Tailwind palettes, arbitrary size/spacing/surface brackets, raw timing utilities, or inline magic spring numbers.
4. Keep long-form Markdown/MDX prose quarantined inside `.typeset` and wrap interactive UI islands inside prose with `data-type-resume`.
5. Respect scope boundaries (`data-color-scope`, `data-type-scope`, `data-motion-scope`) and never import or apply foreign-scope exclusive tokens, roles, attributes, or presets.
6. After editing UI files, run `node scripts/check-design-contract.mjs` and resolve every reported violation before finishing.
