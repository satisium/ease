---
name: design-authoring
description: Author or modify source design-system/*.config.ts files and recompile generated CSS, TS, and sidecar artifacts.
---

When authoring or updating design system configuration files:

1. Edit source `design-system/*.config.ts` files only; never hand-edit compiled `*.generated.*` or `*.contract.json` outputs.
2. Read lines 1–15 manifest header only; never load a full `.generated.css` file.
3. Keep `color`, `type`, `motion`, and `surface` configs pure and deterministic so downstream builds remain reproducible.
4. Recompile after edits and run `node scripts/check-design-contract.mjs` to confirm zero contract violations.
