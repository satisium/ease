"use client"

import * as React from "react"
import { useEaseStore } from "@/hooks/use-ease-store"
import { evaluateDuel, trackRegistry, type DuelTileTelemetry } from "@/core"
import { cn } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"

export interface CompareTelemetrySlabProps {
  className?: string
}

export function CompareTelemetrySlab({ className }: CompareTelemetrySlabProps) {
  const compareQueue = useEaseStore((s) => s.compareQueue)
  const globalCompareTarget = useEaseStore((s) => s.globalCompareTarget)
  const trackBindings = useEaseStore((s) => s.trackBindings)
  const applyCompareWinner = useEaseStore((s) => s.applyCompareWinner)

  const visibleItems = React.useMemo(
    () => compareQueue.filter((i) => i.visible),
    [compareQueue]
  )

  const evaluation = React.useMemo(() => {
    if (visibleItems.length < 2) return null

    const tilesForDuel = visibleItems.map((item) => {
      const trackId = item.overrideTrackId ?? globalCompareTarget.trackId
      const track = (trackRegistry.get(trackId) ?? trackRegistry.list()[0])!
      const channels = trackBindings[track.id] ?? track.channels
      const targetChannelId =
        item.overrideChannelId ?? globalCompareTarget.channelId

      let durationMs = 300
      if (targetChannelId === "all") {
        durationMs = Math.max(
          0,
          ...channels.map((ch) => ch.durationMs + ch.delayMs)
        )
      } else {
        const ch = channels.find((c) => c.id === targetChannelId)
        if (ch) durationMs = ch.durationMs + ch.delayMs
      }
      if (durationMs <= 0) durationMs = 300

      const springMode = channels[0]?.springMode ?? "fit"

      return {
        tileId: item.id,
        curve: item.curve,
        durationMs,
        springMode,
      }
    })

    return evaluateDuel(tilesForDuel)
  }, [visibleItems, globalCompareTarget, trackBindings])

  const sortedTiles = React.useMemo<DuelTileTelemetry[]>(() => {
    if (!evaluation) return []
    return [...evaluation.tiles].sort((a, b) => a.rank - b.rank)
  }, [evaluation])

  return (
    <section
      aria-label="Duel Telemetry"
      className={cn(
        "no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl bg-background p-4 select-none",
        className
      )}
    >
      {/* 1. Header: Title + Spread Delta Badge */}
      <div className="flex shrink-0 items-center justify-between">
        <span
          data-type-role="panel-title"
          className="font-semibold text-foreground"
        >
          Duel Telemetry
        </span>
        {evaluation && (
          <span
            data-type-role="control"
            className="rounded-md bg-secondary px-2.5 py-1 font-medium text-muted-foreground tabular-nums"
          >
            <AnimatedNumber
              value={evaluation.settleDeltaMs}
              prefix="Δ "
              suffix="ms spread"
            />
          </span>
        )}
      </div>

      {/* 2. Ranked Contender Cards OR Empty State */}
      {!evaluation || sortedTiles.length < 2 ? (
        <div className="flex flex-1 flex-col items-center justify-center p-4 text-center">
          <p data-type-role="body-xs" className="text-muted-foreground">
            Toggle 2+ staged curves below to compare arrival telemetry.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sortedTiles.map((tile) => {
            const isWinner = tile.rank === 1

            return (
              <div
                key={tile.tileId}
                className={cn(
                  "flex flex-col gap-3 rounded-xl p-3.5 motion-instant",
                  isWinner ? "bg-secondary" : "bg-muted"
                )}
              >
                {/* Top Row: Rank + Curve Name + Winner/Use Button */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      data-type-role="control"
                      className="font-bold text-muted-foreground tabular-nums"
                    >
                      #{tile.rank}
                    </span>
                    <span
                      data-type-role="panel-title"
                      className="truncate font-semibold text-foreground"
                    >
                      {tile.curve.name}
                    </span>
                  </div>

                  {isWinner ? (
                    <span
                      data-type-role="control"
                      className="rounded-md bg-foreground px-2 py-1 font-medium text-background"
                    >
                      Fastest
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => applyCompareWinner(tile.tileId)}
                      aria-label={`Use ${tile.curve.name} as active winner`}
                      data-type-role="control"
                      className="cursor-pointer rounded-md bg-background px-2.5 py-1 font-medium text-foreground motion-instant hover:bg-foreground hover:text-background active:scale-95"
                    >
                      Use
                    </button>
                  )}
                </div>

                {/* 4-Stat Horizontal Row (Title Case aligned with Customize) */}
                <div
                  data-type-role="body-xs"
                  className="grid grid-cols-4 gap-2"
                >
                  <div className="flex flex-col gap-1">
                    <span
                      data-type-role="body-xs"
                      className="text-muted-foreground"
                    >
                      t95
                    </span>
                    <span
                      data-type-role="control"
                      className="font-medium text-foreground tabular-nums"
                    >
                      <AnimatedNumber
                        value={Math.round(tile.telemetry.timeTo95Ms)}
                        suffix="ms"
                      />
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span
                      data-type-role="body-xs"
                      className="text-muted-foreground"
                    >
                      Settle
                    </span>
                    <span
                      data-type-role="control"
                      className="font-medium text-foreground tabular-nums"
                    >
                      <AnimatedNumber
                        value={Math.round(tile.telemetry.settlingTimeMs)}
                        suffix="ms"
                      />
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span
                      data-type-role="body-xs"
                      className="text-muted-foreground"
                    >
                      Peak
                    </span>
                    <span
                      data-type-role="control"
                      className="font-medium text-foreground tabular-nums"
                    >
                      <AnimatedNumber
                        value={Number(tile.telemetry.peakVelocity.toFixed(1))}
                        format={{
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        }}
                        suffix="x"
                      />
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span
                      data-type-role="body-xs"
                      className="text-muted-foreground"
                    >
                      Overshoot
                    </span>
                    <span
                      data-type-role="control"
                      className="font-medium text-foreground tabular-nums"
                    >
                      <AnimatedNumber
                        value={Number(
                          tile.telemetry.overshootPercent.toFixed(1)
                        )}
                        format={{
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        }}
                        suffix="%"
                      />
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
