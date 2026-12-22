---
name: typography
description: Always activate when authoring UI headings, body copy, labels, font scales, or embedding Markdown prose.
---

Before adding or editing any typography styling:

1. Inspect `styles/type/type.generated.css` (or `src/styles/type/type.generated.css`) and `type.contract.json` for registered roles and scopes. Read lines 1–15 manifest header only; never load a full `.generated.css` file.
2. Semantic UI HTML first: use bare `<h1>`–`<h6>`, `<p>`, `<small>`, and `<code>` without size, leading, or tracking utilities.
3. For compact UI chrome or when visual hierarchy differs from HTML outline (e.g., an `<h2>` styled as an eyebrow), apply a registered `data-type-role` from the Manifest (`title-sm`, `body-sm`, `body-xs`, `mono-sm`, `label`, `caption`, `eyebrow`).
4. Keep Markdown prose strictly separate: wrap long-form articles, docs, and MDX output in `.typeset` (handled by the dedicated prose stylesheet; never annotate Markdown prose with UI `data-type-role` attributes). When slotting an interactive UI component inside `.typeset`, wrap that component in `data-type-resume`.
5. Never write raw `font-size`, `line-height`, `letter-spacing`, or Tailwind sizing classes (`text-xs`..`text-9xl`, `text-[...]`, `leading-*`, `tracking-*`). Color, alignment, wrapping, and truncation utilities (`text-muted-foreground`, `text-center`, `text-balance`, `truncate`, `line-clamp-*`) are permitted.
6. Wrap untrusted user-generated text in `data-type-ugc`, and never use `Scope "landing" ONLY` roles (`heroDisplay`) inside App UI or `Scope "app" ONLY` roles (`kpi`) inside Marketing pages.
7. After editing UI files, run `node scripts/check-design-contract.mjs` and fix every reported violation before finishing.
