import type { Transition, Variants } from "motion/react"

import {
  getMotionPresets,
  getMotionTransitions,
  motionCurves,
  motionPanelTransitions,
  motionPresets,
  motionSprings,
  motionTransitions,
  staggerDelay,
  withReducedBlur,
} from "@/styles/motion/motion.generated"

export {
  getMotionPresets,
  getMotionTransitions,
  motionCurves,
  motionPanelTransitions,
  motionPresets,
  motionSprings,
  motionTransitions,
  staggerDelay,
  withReducedBlur,
}
export type {
  MotionPresetOptions,
  MotionScope,
  MotionSide,
  MotionStyleMap,
} from "@/styles/motion/motion.generated"

/** Shell geometry constants shared across Satisium surfaces. */
export const SATISIUM_SHELL_HEADER_HEIGHT = 56
export const SATISIUM_SHELL_RAIL_WIDTH = 240
export const SATISIUM_SHELL_MAX_WIDTH = 1280

/** Timing constants aligned with Motion Engine v1.7 (studios tier). */
export const DURATION = {
  fast: motionTransitions.instant.enter.duration,
  normal: motionTransitions.micro.enter.duration,
  slow: motionPanelTransitions.flank.duration,
  display: 0.6,
} as const

/** Cubic-bezier tuples derived from Motion Engine v1.7 curves. */
export const EASE: Record<
  "outExpo" | "inOut" | "snap" | "springOut" | "cinematic",
  [number, number, number, number]
> = {
  outExpo: [...motionCurves.out],
  inOut: [...motionCurves.inOut],
  snap: [0.2, 1, 0.2, 1],
  springOut: [0.3, 1.5, 0.5, 1],
  /** Cinematic Filmic Curve derived from motionCurves.cinematic. */
  cinematic: [...motionCurves.cinematic],
}

/** Named springs for Ease studio UI (backed by motionSprings where canonical). */
export const SPRING: Record<
  "card" | "snappy" | "pill" | "soft" | "gentle" | "fluid",
  Transition
> = {
  card: { type: "spring", stiffness: 380, damping: 38, mass: 0.8 }, // motion-engine-ignore: legacy Ease card spring
  snappy: motionSprings.snappy,
  pill: motionSprings.snappy,
  soft: motionSprings.smooth,
  gentle: { type: "spring", stiffness: 120, damping: 14 }, // motion-engine-ignore: legacy Ease gentle badge spring
  fluid: { type: "spring", stiffness: 85, damping: 24, mass: 1.4 }, // motion-engine-ignore: legacy Ease kinetic scrub spring
}

/** Standard presets. Reduced motion is handled globally by <MotionConfig reducedMotion="user">. */
export const FADE_IN: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

export const SLIDE_UP: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
}

export const STAGGER_CHILDREN = 0.025

/** Canonical Satisium Shell Motion Grammar ("Quiet Precision") backed by Motion Engine v1.7 */
export const SATISIUM_EASE_DECEL = motionCurves.out
export const SATISIUM_EASE_QUINT = [0.22, 1, 0.36, 1] as const
export const SATISIUM_EASE_ACCEL = [0.4, 0, 1, 1] as const
export const SATISIUM_IOS_SHEET_EASE = motionCurves.sheet

export const SATISIUM_SPRING_PILL = motionSprings.snappy

export const SATISIUM_CASSETTE_TRANSITION = {
  duration: 0.34,
  ease: SATISIUM_EASE_DECEL,
} as const

export const SATISIUM_STAGE_MORPH_TRANSITION = {
  duration: 0.26,
  ease: SATISIUM_EASE_QUINT,
} as const

export const SATISIUM_FLANK_SLIDE_TRANSITION = motionPanelTransitions.flank

export const SATISIUM_LEFT_COLLAPSE_TRANSITION = motionPanelTransitions.collapse

export const SATISIUM_STAGE_SLIDE_TRANSITION = motionPanelTransitions.stage

export const SATISIUM_CARD_POP_VARIANTS = {
  initial: { opacity: 0, scale: 0.88, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.2, ease: SATISIUM_EASE_DECEL },
  },
  exit: {
    opacity: 0,
    scale: 0.88,
    filter: "blur(4px)",
    transition: { duration: 0.14, ease: SATISIUM_EASE_ACCEL },
  },
} as const

export const SATISIUM_POPOVER_VARIANTS = {
  initial: { opacity: 0, scale: 0.95, y: 4, filter: "blur(2px)" },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.15, ease: SATISIUM_EASE_DECEL },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 2,
    filter: "blur(2px)",
    transition: { duration: 0.11, ease: SATISIUM_EASE_ACCEL },
  },
} as const

export const SATISIUM_MODAL_TRANSITION = {
  enter: { duration: 0.22, ease: SATISIUM_EASE_DECEL },
  exit: { duration: 0.14, ease: SATISIUM_EASE_ACCEL },
} as const

export const SATISIUM_PRESS_CLASS =
  "transition-transform motion-instant active:scale-[0.97]"
