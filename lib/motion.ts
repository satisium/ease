import {
  motionCurves,
  motionPanelTransitions,
  motionSprings,
  motionTransitions,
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
} from "@/styles/motion/motion.generated"
export type {
  MotionPresetOptions,
  MotionScope,
  MotionSide,
  MotionStyleMap,
} from "@/styles/motion/motion.generated"

/* ============================================================================
 * UNIVERSAL APP-LAYER EXTENSIONS
 * Bridges app-level framer-motion variants onto the compiled Motion Engine
 * socket (`motionPanelTransitions` and `withReducedBlur` are compiled in v1.7).
 * ============================================================================ */

export const motionVariants = {
  cardPop: {
    initial: { opacity: 0, scale: 0.88, filter: "blur(4px)" },
    animate: {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transition: motionTransitions.micro.enter,
    },
    exit: {
      opacity: 0,
      scale: 0.88,
      filter: "blur(4px)",
      transition: motionTransitions.micro.exit,
    },
  },
  popover: {
    initial: { opacity: 0, scale: 0.95, y: 4, filter: "blur(2px)" },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      filter: "blur(0px)",
      transition: motionTransitions.micro.enter,
    },
    exit: {
      opacity: 0,
      scale: 0.96,
      y: 2,
      filter: "blur(2px)",
      transition: motionTransitions.micro.exit,
    },
  },
} as const

/* ============================================================================
 * LEGACY COMPATIBILITY ALIASES
 * Prefer the unbranded socket exports above in new code.
 * ============================================================================ */

/** @deprecated Use `motionCurves.out`. */
export const SATISIUM_EASE_DECEL = motionCurves.out
/**
 * @deprecated Use `motionCurves.out` directly.
 * Intentionally shares `motionCurves.out` to match the socket's asymmetric-exit
 * convention (shorter duration via `exitRatio`, snappy out-curve).
 */
export const SATISIUM_EASE_ACCEL = motionCurves.out
/** @deprecated Use `motionCurves.sheet`. */
export const SATISIUM_IOS_SHEET_EASE = motionCurves.sheet
/** @deprecated Use `motionSprings.snappy`. */
export const SATISIUM_SPRING_PILL = motionSprings.snappy

/** @deprecated Use `motionPanelTransitions.flank`. */
export const SATISIUM_FLANK_SLIDE_TRANSITION = motionPanelTransitions.flank
/** @deprecated Use `motionPanelTransitions.collapse`. */
export const SATISIUM_LEFT_COLLAPSE_TRANSITION = motionPanelTransitions.collapse
/** @deprecated Use `motionPanelTransitions.stage`. */
export const SATISIUM_STAGE_SLIDE_TRANSITION = motionPanelTransitions.stage

/** @deprecated Use `motionVariants.cardPop`. */
export const SATISIUM_CARD_POP_VARIANTS = motionVariants.cardPop
/** @deprecated Use `motionVariants.popover`. */
export const SATISIUM_POPOVER_VARIANTS = motionVariants.popover
