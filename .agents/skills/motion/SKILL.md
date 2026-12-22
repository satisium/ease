---
name: motion
description: Always activate when adding transitions, hover/press interactions, popovers, drawers, modals, or scroll/hero animations.
---

Before adding or editing any motion or animation:

1. Inspect `styles/motion/motion.generated.css` (or `src/styles/motion/motion.generated.css`) and `motion.contract.json` for registered utilities, adapters, and presets. Read lines 1–15 manifest header only; never load a full `.generated.css` file.
2. Silence is default: do not animate static layouts, headings, or containers without functional purpose.
3. CSS first (~80% of UI): use registered atomic utilities (`motion-instant`, `motion-micro`, `motion-press`, `motion-spring-snappy`) or `data-motion-adapter="surface | overlay"` for Radix/Popover overlays. `motion-press` composes cleanly with `motion-micro` and `motion-spring-*`.
4. JS physics (interruptible gestures, unmount choreography, `layoutId`): import from `styles/motion/motion.generated.ts` (or `src/styles/motion/motion.generated.ts`: `motionPresets.surface("bottom", { style })`, `motionPresets.drawer("right")`, `motionPresets.overlay`, `getMotionPresets("landing")`, `motionSprings.snappy`, `staggerDelay`). Runtime targets are `motion/react`, CSS, and WAAPI (GSAP helpers are intentionally deferred). Ensure root wraps `<MotionConfig reducedMotion="user">`.
5. Never write `transition-all`, `transition: all`, raw `duration-*` / `ease-*`, arbitrary timing brackets (`duration-[...]`), layout animations (`width`, `height`, `top`, `left`, `margin`, `padding`), inline magic spring numbers (`stiffness: 350`), or `0.001ms !important` resets.
6. Respect scope boundaries strictly: never use `data-motion-hero` or `motionLandingPresets.reveal` inside App UI (`src/app/(app)/**`, `src/components/app/**`). Above-the-fold hero entries must use CSS-only `data-motion-hero` (never JS `opacity: 0` initial state).
7. After editing UI files, run `node scripts/check-design-contract.mjs` and fix every reported violation before finishing.
