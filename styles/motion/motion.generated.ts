/* ============================================================================
 * MOTION PHYSICS MODULE (Motion Engine v1.7 — Do Not Edit)
 * Zero Imports | Pure Data | 1:1 Per-Scope Parity With motion.generated.css
 * ============================================================================ */

export type MotionScope = "app" | "docs" | "landing"
export type MotionSide = "top" | "bottom" | "left" | "right"
export type MotionStyleMap = Record<string, string | number>

export interface MotionPresetOptions {
  style?: MotionStyleMap
}

const SPRINGS_BY_SCOPE = {
  app: {
    snappy: { type: "spring" as const, stiffness: 460, damping: 34, mass: 0.8 },
    smooth: { type: "spring" as const, stiffness: 300, damping: 32, mass: 1 },
    drawer: { type: "spring" as const, stiffness: 320, damping: 36, mass: 1 },
  },
  docs: {
    snappy: { type: "spring" as const, stiffness: 380, damping: 36, mass: 1 },
    smooth: { type: "spring" as const, stiffness: 260, damping: 32, mass: 1 },
    drawer: { type: "spring" as const, stiffness: 320, damping: 36, mass: 1 },
  },
  landing: {
    snappy: { type: "spring" as const, stiffness: 460, damping: 34, mass: 0.8 },
    smooth: { type: "spring" as const, stiffness: 250, damping: 30, mass: 1 },
    drawer: { type: "spring" as const, stiffness: 320, damping: 36, mass: 1 },
  },
} as const

export const motionSprings = SPRINGS_BY_SCOPE["app"]

export const motionCurves = {
  out: [0.16, 1, 0.3, 1] as const,
  inOut: [0.4, 0, 0.2, 1] as const,
  cinematic: [0.65, 0, 0.076, 1] as const,
  sheet: [0.32, 0.72, 0, 1] as const,
} as const

const TRANSITIONS_BY_SCOPE = {
  app: {
    instant: {
      enter: { duration: 0.12, ease: motionCurves["out"] },
      exit: { duration: 0.086, ease: motionCurves["out"] },
    },
    micro: {
      enter: { duration: 0.18, ease: motionCurves["out"] },
      exit: { duration: 0.13, ease: motionCurves["out"] },
    },
    surface: {
      enter: SPRINGS_BY_SCOPE["app"]["snappy"],
      exit: { duration: 0.118, ease: motionCurves["out"] },
    },
    overlay: {
      enter: { duration: 0.242, ease: motionCurves["out"] },
      exit: { duration: 0.174, ease: motionCurves["out"] },
    },
    drawer: {
      enter: SPRINGS_BY_SCOPE["app"]["drawer"],
      exit: { duration: 0.193, ease: motionCurves["out"] },
    },
    layout: SPRINGS_BY_SCOPE["app"]["snappy"],
  },
  docs: {
    instant: {
      enter: { duration: 0.12, ease: motionCurves["out"] },
      exit: { duration: 0.086, ease: motionCurves["out"] },
    },
    micro: {
      enter: { duration: 0.18, ease: motionCurves["out"] },
      exit: { duration: 0.13, ease: motionCurves["out"] },
    },
    surface: {
      enter: SPRINGS_BY_SCOPE["docs"]["snappy"],
      exit: { duration: 0.155, ease: motionCurves["out"] },
    },
    overlay: {
      enter: { duration: 0.291, ease: motionCurves["out"] },
      exit: { duration: 0.21, ease: motionCurves["out"] },
    },
    drawer: {
      enter: SPRINGS_BY_SCOPE["docs"]["drawer"],
      exit: { duration: 0.193, ease: motionCurves["out"] },
    },
    layout: SPRINGS_BY_SCOPE["docs"]["snappy"],
  },
  landing: {
    instant: {
      enter: { duration: 0.12, ease: motionCurves["out"] },
      exit: { duration: 0.086, ease: motionCurves["out"] },
    },
    micro: {
      enter: { duration: 0.18, ease: motionCurves["out"] },
      exit: { duration: 0.13, ease: motionCurves["out"] },
    },
    surface: {
      enter: SPRINGS_BY_SCOPE["landing"]["snappy"],
      exit: { duration: 0.118, ease: motionCurves["out"] },
    },
    overlay: {
      enter: { duration: 0.276, ease: motionCurves["out"] },
      exit: { duration: 0.199, ease: motionCurves["out"] },
    },
    drawer: {
      enter: SPRINGS_BY_SCOPE["landing"]["drawer"],
      exit: { duration: 0.193, ease: motionCurves["out"] },
    },
    layout: SPRINGS_BY_SCOPE["landing"]["snappy"],
  },
} as const

export function getMotionTransitions(scope: MotionScope = "app") {
  return TRANSITIONS_BY_SCOPE[scope]
}

export const motionTransitions = TRANSITIONS_BY_SCOPE["app"]

export const motionPanelTransitions = {
  flank: { duration: 0.38, ease: motionCurves["sheet"] },
  collapse: { duration: 0.42, ease: motionCurves["sheet"] },
  stage: { duration: 0.46, ease: motionCurves["sheet"] },
} as const

const SURFACE_DIRECTION: Record<
  MotionSide,
  { x: number; y: number; origin: string }
> = {
  top: { x: 0, y: 0, origin: "bottom center" },
  bottom: { x: 0, y: 0, origin: "top center" },
  left: { x: 0, y: 0, origin: "right center" },
  right: { x: 0, y: 0, origin: "left center" },
}

const DRAWER_OFFSET: Record<
  MotionSide,
  { x: string | number; y: string | number }
> = {
  top: { x: 0, y: "-100%" },
  bottom: { x: 0, y: "100%" },
  left: { x: "-100%", y: 0 },
  right: { x: "100%", y: 0 },
}

export function getMotionPresets(scope: MotionScope = "app") {
  const transitions = TRANSITIONS_BY_SCOPE[scope]

  return {
    surface(side: MotionSide = "bottom", options?: MotionPresetOptions) {
      const dir = SURFACE_DIRECTION[side]
      return {
        initial: { opacity: 0, scale: 0.96, x: dir.x, y: dir.y },
        animate: {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          transition: transitions.surface.enter,
        },
        exit: {
          opacity: 0,
          scale: 0.96,
          x: dir.x,
          y: dir.y,
          transition: transitions.surface.exit,
        },
        style: { transformOrigin: dir.origin, ...options?.style },
      }
    },

    drawer(side: MotionSide = "right", options?: MotionPresetOptions) {
      const offset = DRAWER_OFFSET[side]
      return {
        initial: { x: offset.x, y: offset.y },
        animate: { x: 0, y: 0, transition: transitions.drawer.enter },
        exit: { x: offset.x, y: offset.y, transition: transitions.drawer.exit },
        ...(options?.style ? { style: options.style } : {}),
      }
    },

    overlay: {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: transitions.overlay.enter },
      exit: { opacity: 0, transition: transitions.overlay.exit },
    },

    layout: {
      transition: transitions.layout,
    },
  }
}

export const motionPresets = getMotionPresets("app")

/* Scope "landing" Exclusive JS Presets (Path-guarded via motion.contract.json) */
export const motionLandingPresets = {
  reveal: {
    initial: { opacity: 0, y: 12 },
    whileInView: {
      opacity: 1,
      y: 0,
      transition: SPRINGS_BY_SCOPE["landing"]["smooth"],
    },
    viewport: { once: true, amount: "some" as const },
  },
} as const

/**
 * Strips animated `filter: blur(...)` transitions when reduced motion is active,
 * preserving opacity, scale, and transform cues.
 */
export function withReducedBlur<
  T extends Record<string, Record<string, unknown>>,
>(variants: T, reduced: boolean | null | undefined): T {
  if (!reduced) return variants
  const out: Record<string, Record<string, unknown>> = {}
  for (const [key, state] of Object.entries(variants)) {
    out[key] = "filter" in state ? { ...state, filter: "blur(0px)" } : state
  }
  return out as T
}

export function staggerDelay(index: number, cap = 6): number {
  return Math.min(Math.max(index, 0), cap) * 0.035
}
