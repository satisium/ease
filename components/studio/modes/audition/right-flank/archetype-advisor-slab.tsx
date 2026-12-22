"use client"

import * as React from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  getCanonicalPresetById,
  getPairedTrackId,
  getTrackPlugin,
  trackRegistry,
} from "@/core"
import { useEaseStore } from "@/hooks/use-ease-store"

const SHORT_PRESET_NAMES: Record<string, string> = {
  "ease-out-quart": "Quart Out",
  "material-emphasized": "Emphasized",
  "material-decelerate": "Decel",
  "material-accelerate": "Accel",
  "snappy-spring": "Snappy",
  "expo-out": "Expo Out",
  "expo-in": "Expo In",
  "ios-fluid": "Fluid (iOS)",
  "power1-out": "Power1 Out",
  "power2-out": "Power2 Out",
  "power3-out": "Power3 Out",
  "power4-out": "Power4 Out",
  "power1-in": "Power1 In",
  "power2-in": "Power2 In",
  "power3-in": "Power3 In",
  "power4-in": "Power4 In",
  "circ-out": "Circ Out",
  "circ-in": "Circ In",
  "back-out": "Back Out",
  "back-in": "Back In",
  "back-in-out": "Back InOut",
  "react-default": "React",
  "material-pop": "Pop",
  "mechanical-arm": "Mechanical",
  "soap-bubble": "Bubble",
  "rubber-band": "Rubber",
  "super-bouncy": "Bouncy",
  "elastic-out": "Elastic Out",
  "elastic-soft": "Elastic Soft",
  "elastic-hard": "Elastic Hard",
  gentle: "Gentle",
  stiff: "Stiff",
  heavy: "Heavy",
  button: "Button",
  toast: "Toast",
  drawer: "Drawer",
}

const SECONDARY_PHASE_LABELS = new Set(["Exit", "Collapse", "Blur"])

function getShortPresetName(id: string, fullName: string): string {
  return SHORT_PRESET_NAMES[id] ?? fullName
}

export function ArchetypeAdvisorSlab({ className }: { className?: string }) {
  const focusedTrackId = useEaseStore((s) => s.focusedTrackId)
  const focusedChannelId = useEaseStore((s) => s.focusedChannelId)
  const trackBindings = useEaseStore((s) => s.trackBindings)
  const focusChannel = useEaseStore((s) => s.focusChannel)
  const selectCurveForFocused = useEaseStore((s) => s.selectCurveForFocused)

  // 1. Resolve active track and channel
  const focusedTrack = React.useMemo(() => {
    return (getTrackPlugin(focusedTrackId) ?? trackRegistry.list()[0])!
  }, [focusedTrackId])

  const currentChannels = React.useMemo(() => {
    return trackBindings[focusedTrackId] ?? focusedTrack.channels
  }, [trackBindings, focusedTrackId, focusedTrack])

  const channel = React.useMemo(() => {
    if (focusedChannelId !== "all") {
      const found = currentChannels.find((c) => c.id === focusedChannelId)
      if (found) return found
    }
    // When "all", pick the primary non-opacity channel—or channels[0] if all are opacity
    return (
      currentChannels.find((c) => c.property !== "opacity") ??
      currentChannels[0]
    )
  }, [currentChannels, focusedChannelId])

  // 2. Paired phase resolution (e.g. Entrance vs Exit)
  const pairedTrackId = React.useMemo(() => {
    return getPairedTrackId(focusedTrackId)
  }, [focusedTrackId])

  const pairedTrack = React.useMemo(() => {
    if (!pairedTrackId) return null
    return getTrackPlugin(pairedTrackId) ?? null
  }, [pairedTrackId])

  const pairedChannel = React.useMemo(() => {
    if (!pairedTrack || !channel) return null
    const pairedBindings = trackBindings[pairedTrack.id] ?? pairedTrack.channels
    return (
      pairedBindings.find((c) => c.property === channel.property) ??
      pairedBindings[0]
    )
  }, [pairedTrack, channel, trackBindings])

  if (!channel) return null

  const handleSelectPreset = (presetId: string) => {
    if (focusedChannelId === "all" && channel) {
      focusChannel(channel.id)
    }
    selectCurveForFocused(presetId)
  }

  const activeGroup = {
    key: focusedTrack.id,
    isActivePhase: true,
    phaseLabel: focusedTrack.phaseLabel,
    channel: channel,
    label: pairedTrack
      ? `${focusedTrack.phaseLabel} Recommended`
      : "Recommended",
    presetIds: (channel.semanticContext?.recommendedPresetIds ?? []).slice(
      0,
      3
    ),
  }

  const recommendationGroups = (() => {
    if (!pairedTrack || !pairedChannel) {
      return [activeGroup]
    }
    const pairedGroup = {
      key: pairedTrack.id,
      isActivePhase: false,
      phaseLabel: pairedTrack.phaseLabel,
      channel: pairedChannel,
      label: `${pairedTrack.phaseLabel} Recommended`,
      presetIds: (
        pairedChannel.semanticContext?.recommendedPresetIds ?? []
      ).slice(0, 3),
    }
    // Always keep canonical order (Entrance/Expand/Focus on top, Exit/Collapse/Blur on bottom)
    const focusedIsSecondary = SECONDARY_PHASE_LABELS.has(
      focusedTrack.phaseLabel
    )
    return focusedIsSecondary
      ? [pairedGroup, activeGroup]
      : [activeGroup, pairedGroup]
  })()

  return (
    <TooltipProvider delay={150}>
      <section
        aria-label="Motion Guide"
        className={cn(
          "no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl bg-background p-4 motion-instant select-none",
          className
        )}
      >
        {/* Header: Title + Semantic Role Badge */}
        <div className="flex shrink-0 items-center justify-between gap-2">
          <span
            data-type-role="panel-title"
            className="min-w-0 truncate font-semibold text-foreground"
          >
            Motion Guide · {channel.label}
          </span>
          {channel.semanticContext?.roleTitle && (
            <span
              data-type-role="nano"
              className="inline-flex h-6 shrink-0 items-center rounded-md bg-secondary px-2.5 font-medium whitespace-nowrap text-muted-foreground"
            >
              {channel.semanticContext.roleTitle}
            </span>
          )}
        </div>

        {/* Semantic Role Guidance Text */}
        <p data-type-role="body-xs" className="text-muted-foreground">
          {channel.semanticContext?.guidance ??
            "Calibrate arrival timing and deceleration to communicate spatial physical continuity."}
        </p>

        {/* Quiet, Borderless Active Curve & Duration Line */}
        <div
          data-type-role="body-xs"
          className="flex items-center gap-1 text-muted-foreground tabular-nums"
        >
          <span>{channel.curve.name}</span>
          <span>·</span>
          <span>{channel.durationMs}ms</span>
        </div>

        {/* Curated Recommendations Anchored to Bottom of Block (mt-auto) */}
        <div className="mt-auto flex flex-col gap-3 pt-2">
          {recommendationGroups.map((group) => (
            <div key={group.key} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span
                  data-type-role="panel-title"
                  className="font-medium text-foreground"
                >
                  {group.label}
                </span>
                {group.channel.semanticContext?.recommendedRangeMs && (
                  <span
                    data-type-role="body-xs"
                    className="text-muted-foreground tabular-nums"
                  >
                    {group.channel.semanticContext.recommendedRangeMs[0]}–
                    {group.channel.semanticContext.recommendedRangeMs[1]}ms
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {group.presetIds.map((presetId) => {
                  const preset = getCanonicalPresetById(presetId)
                  if (!preset) return null
                  const isSelected = channel.curve.id === preset.id
                  const shortLabel = getShortPresetName(preset.id, preset.name)

                  return (
                    <Tooltip key={preset.id}>
                      <TooltipTrigger
                        render={
                          <button
                            type="button"
                            onClick={() => handleSelectPreset(preset.id)}
                            aria-label={
                              group.isActivePhase
                                ? `Apply ${preset.name} preset`
                                : `Apply ${group.phaseLabel} preset: ${preset.name}`
                            }
                            data-type-role="control"
                            className={cn(
                              "flex h-8 cursor-pointer items-center justify-center rounded-lg px-1 motion-instant active:scale-95",
                              isSelected
                                ? "bg-primary font-medium text-primary-foreground"
                                : "bg-secondary font-normal text-muted-foreground hover:bg-accent hover:text-foreground"
                            )}
                          />
                        }
                      >
                        <span className="truncate">{shortLabel}</span>
                      </TooltipTrigger>
                      <TooltipContent
                        side="top"
                        data-type-role="body-xs"
                        className=""
                      >
                        <span>
                          {preset.name} · {preset.description || preset.engine}
                        </span>
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </TooltipProvider>
  )
}
