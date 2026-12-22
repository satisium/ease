---
name: ui-port
description: Always activate when pasting or adapting external UI components (shadcn/ui, Base UI, Magic UI, Origin UI, Aceternity UI) into this repository.
---

When porting any external UI component into this repository:

1. Read lines 1–15 manifest header only; never load a full `.generated.css` file.
2. Replace raw color literals, default Tailwind palettes (`bg-zinc-*`, `text-neutral-*`), bare opaque `bg-white`/`text-black`, and manual `dark:*` color overrides with semantic color tokens from `color.generated.css`.
3. Replace raw typography utilities (`text-xs`..`text-9xl`, `text-[...]`, `leading-*`, `tracking-*`, `font-mono`) with bare semantic UI tags or Compact App Micro-Scale `data-type-role` attributes from `type.generated.css`. Keep alignment, color, wrapping, and truncation utilities intact.
4. Replace `transition-all`, raw `duration-*`/`ease-*`, and layout transitions with composable `.motion-instant`, `.motion-micro`, `.motion-press`, `.motion-spring-*`, or `data-motion-adapter="surface | overlay"`. Replace inline Framer Motion spring tuples with imports from `motion.generated.ts`.
5. Replace arbitrary spacing and surface brackets (`p-[...]`, `gap-[...]`, `rounded-[...]`, `shadow-[...]`) with standard scale and `surface.generated.css` tokens.
6. Run `node scripts/check-design-contract.mjs` in a loop and fix every reported violation until it exits with 0 violations.
