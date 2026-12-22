"use client"

import * as React from "react"
import { TrackConductor } from "@/core"

export interface CompareTileClockContextValue {
  conductor: TrackConductor
  getActiveClock: () => "global" | "local"
  getLocalTrackId: () => string | null
  playLocal: (trackId: string, durationMs?: number) => void
  markGlobalActive: () => void
  subscribeLocalPlaying: (listener: (playing: boolean) => void) => () => void
}

const CompareTileClockContext =
  React.createContext<CompareTileClockContextValue | null>(null)

export interface CompareTileClockProviderProps {
  initialTrackId: string
  children: React.ReactNode
}

/**
 * Provides an isolated per-tile TrackConductor for direct user interactions
 * inside Compare Mode without mutating the global clock, scrubber, or sibling tiles.
 */
export function CompareTileClockProvider({
  initialTrackId,
  children,
}: CompareTileClockProviderProps) {
  const [conductor] = React.useState(
    () => new TrackConductor(undefined, initialTrackId)
  )

  const activeClockRef = React.useRef<"global" | "local">("global")
  const localTrackIdRef = React.useRef<string | null>(null)
  const localListenersRef = React.useRef<Set<(playing: boolean) => void>>(
    new Set()
  )
  const lastPlayingRef = React.useRef(false)

  React.useEffect(() => {
    const unsub = conductor.subscribe((snap) => {
      const isPlaying =
        snap.playbackState === "playing" || snap.playbackState === "resting"
      if (isPlaying !== lastPlayingRef.current) {
        lastPlayingRef.current = isPlaying
        for (const listener of localListenersRef.current) {
          listener(isPlaying)
        }
      }
    })

    return () => {
      unsub()
      conductor.pause()
    }
  }, [conductor])

  const value = React.useMemo<CompareTileClockContextValue>(
    () => ({
      conductor,
      getActiveClock: () => activeClockRef.current,
      getLocalTrackId: () =>
        activeClockRef.current === "local" ? localTrackIdRef.current : null,
      playLocal: (trackId: string, durationMs?: number) => {
        activeClockRef.current = "local"
        localTrackIdRef.current = trackId
        conductor.triggerLive(trackId, durationMs)
      },
      markGlobalActive: () => {
        activeClockRef.current = "global"
        localTrackIdRef.current = null
        if (conductor.getSnapshot().playbackState !== "idle") {
          conductor.pause()
        }
      },
      subscribeLocalPlaying: (listener: (playing: boolean) => void) => {
        localListenersRef.current.add(listener)
        listener(lastPlayingRef.current)
        return () => {
          localListenersRef.current.delete(listener)
        }
      },
    }),
    [conductor]
  )

  return (
    <CompareTileClockContext.Provider value={value}>
      {children}
    </CompareTileClockContext.Provider>
  )
}

export function useCompareTileClock(): CompareTileClockContextValue | null {
  return React.useContext(CompareTileClockContext)
}
