"use client"

import { cn } from "@/lib/utils"
import { trackEvent } from "@/lib/analytics"
import { useCommandStore } from "@/store/use-command-store"
import { useTheme } from "next-themes"
import { switchThemeWithTransition } from "@/lib/theme-transition"
import { useRouter } from "next/navigation"
import * as React from "react"
import { logger } from "@/lib/logger"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import {
  ArrowMoveDownLeftIcon,
  ArrowRight01Icon,
  Clock02Icon,
  CommandIcon,
  ComponentIcon,
  Github01Icon,
  LaptopIcon,
  Layers01Icon,
  Link01Icon,
  MoonSlowWindIcon,
  Search01Icon,
  Sun02Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { PROJECT } from "@/lib/social-links"
import {
  useOptionalEaseStoreApi,
  type EaseStoreApi,
} from "@/hooks/use-ease-store"
import { useStore } from "zustand"
import {
  ALL_CANONICAL_PRESETS,
  listComponentTracks,
  searchEaseCommandCatalog,
  type SearchResultKind,
} from "@/core"

type StaticItem = {
  id: string
  title: React.ReactNode
  searchString: string
  subtitle?: string
  group: string
  icon: React.ReactNode
  url?: string
  action?: () => void
  aliases?: string[]
  shortcut?: string
}

export interface CommandMenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "icon"
}

/**
 * 🌟 THE UNIVERSAL TRIGGER BUTTON
 */
export const CommandMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  CommandMenuTriggerProps
>(({ className, variant = "default", onClick, ...props }, ref) => {
  const { setIsOpen } = useCommandStore()

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsOpen(true)
    onClick?.(e)
  }

  if (variant === "icon") {
    return (
      <button
        ref={ref}
        aria-label="Open command menu"
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground motion-micro hover:scale-105 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none active:scale-95",
          className
        )}
        onClick={handleClick}
        {...props}
      >
        <HugeiconsIcon icon={Search01Icon} className="size-4" />
      </button>
    )
  }

  return (
    <button
      ref={ref}
      aria-label="Open command menu"
      data-type-role="body-sm"
      className={cn(
        "group flex w-full items-center gap-2 rounded-xl bg-background px-3 py-2.5 font-medium text-muted-foreground motion-micro hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
        className
      )}
      onClick={handleClick}
      {...props}
    >
      <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0" />
      <span className="flex-1 truncate text-left">Search Anything...</span>
      <kbd
        data-type-role="mono-xs"
        className="pointer-events-none inline-flex h-5 shrink-0 items-center gap-1 rounded border border-border bg-background px-1.5 font-medium text-muted-foreground transition-colors group-hover:text-foreground"
      >
        <span data-type-role="body-xs">⌘</span>K
      </kbd>
    </button>
  )
})
CommandMenuTrigger.displayName = "CommandMenuTrigger"

function getEaseKindBadge(kind: SearchResultKind): string {
  switch (kind) {
    case "preset":
      return "Preset"
    case "custom-root":
      return "Custom"
    case "custom-variant":
      return "Variant"
    case "track":
      return "Component"
  }
}

function getEaseIcon(kind: SearchResultKind) {
  switch (kind) {
    case "preset":
      return (
        <HugeiconsIcon
          icon={Layers01Icon}
          className="mr-3 size-4 shrink-0 text-primary"
        />
      )
    case "custom-root":
      return (
        <HugeiconsIcon
          icon={SparklesIcon}
          className="mr-3 size-4 shrink-0 text-primary"
        />
      )
    case "custom-variant":
      return (
        <HugeiconsIcon
          icon={Layers01Icon}
          className="mr-3 size-4 shrink-0 text-muted-foreground"
        />
      )
    case "track":
      return (
        <HugeiconsIcon
          icon={ComponentIcon}
          className="mr-3 size-4 shrink-0 text-primary"
        />
      )
  }
}

interface EaseCommandGroupProps {
  query: string
  easeStore: EaseStoreApi
  onClose: () => void
}

function EaseCommandGroup({
  query,
  easeStore,
  onClose,
}: EaseCommandGroupProps) {
  const customCurves = useStore(easeStore, (s) => s.customCurves)

  const results = React.useMemo(() => {
    return searchEaseCommandCatalog({
      query,
      presets: ALL_CANONICAL_PRESETS,
      customCurves,
      tracks: listComponentTracks(),
      limit: 10,
    })
  }, [query, customCurves])

  if (results.length === 0) return null

  return (
    <CommandGroup heading="Studio Curves & Components">
      {results.map((item) => (
        <CommandItem
          key={`ease-${item.kind}-${item.id}`}
          value={`ease-${item.kind}-${item.id}`}
          onSelect={() => {
            if (item.kind === "track") {
              easeStore.getState().focusTrack(item.id)
            } else {
              easeStore.getState().selectCurveForFocused(item.id)
            }
            onClose()
          }}
          className="flex w-full items-center px-4 py-2.5 aria-selected:bg-secondary aria-selected:text-primary"
        >
          {getEaseIcon(item.kind)}
          <div className="flex min-w-0 flex-col items-start gap-0.5">
            <span className="flex items-center gap-2 truncate font-medium text-foreground">
              {item.title}
            </span>
            {item.subtitle && (
              <span
                data-type-role="body-xs"
                className="line-clamp-1 text-muted-foreground"
              >
                {item.subtitle}
              </span>
            )}
          </div>
          <span
            data-type-role="nano"
            className="ml-auto inline-flex shrink-0 items-center rounded-md bg-secondary px-1.5 py-0.5 font-medium text-muted-foreground"
          >
            {getEaseKindBadge(item.kind)}
          </span>
        </CommandItem>
      ))}
      <CommandSeparator className="my-2" />
    </CommandGroup>
  )
}

/**
 * 🌟 THE GLOBAL DIALOG
 */
export function CommandMenuDialog() {
  const router = useRouter()
  const { setTheme } = useTheme()
  const { isOpen, setIsOpen } = useCommandStore()
  const easeStore = useOptionalEaseStoreApi()

  const [query, setQuery] = React.useState("")
  const [, setActiveValue] = React.useState("")
  const [modifier, setModifier] = React.useState<"none" | "meta" | "shift">(
    "none"
  )
  const [recentIds, setRecentIds] = React.useState<string[]>(() => {
    if (typeof window === "undefined") return []
    try {
      const stored = window.localStorage.getItem("satis-recent-searches")
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const saveRecent = React.useCallback((id: string) => {
    if (id.startsWith("action-") || id.startsWith("theme-")) return
    setRecentIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 5)
      try {
        localStorage.setItem("satis-recent-searches", JSON.stringify(next))
      } catch (e) {
        logger.error("Failed to save recent search", e)
      }
      return next
    })
  }, [])

  // 🌍 Global Keyboard Listener
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          (e.target as HTMLElement).isContentEditable ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
          return
        e.preventDefault()
        setIsOpen(true)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [setIsOpen])

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) setModifier("meta")
      else if (e.shiftKey) setModifier("shift")
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setModifier("none")
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown)
      document.addEventListener("keyup", handleKeyUp)
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("keyup", handleKeyUp)
      setModifier("none")
    }
  }, [isOpen])

  const lastFiredZeroQueryRef = React.useRef<string>("")

  React.useEffect(() => {
    if (!query.trim() || !isOpen) {
      lastFiredZeroQueryRef.current = ""
    }
  }, [query, isOpen])

  const staticItems = React.useMemo<StaticItem[]>(() => {
    return [
      {
        id: "action-copy-url",
        title: "Copy Current URL",
        searchString: "Copy Current URL",
        group: "Actions",
        subtitle: "System Utility",
        icon: (
          <HugeiconsIcon
            icon={Link01Icon}
            className="mr-3 size-4 text-muted-foreground"
          />
        ),
        action: () => navigator.clipboard.writeText(window.location.href),
        shortcut: "⇧ ↵",
      },
      {
        id: "action-github",
        title: "GitHub Repository",
        searchString: "GitHub Repository",
        group: "Actions",
        url: PROJECT.github,
        subtitle: "External Link",
        icon: (
          <HugeiconsIcon
            icon={Github01Icon}
            className="mr-3 size-4 text-muted-foreground"
          />
        ),
        shortcut: "⌘ ↵",
      },
      {
        id: "theme-light",
        title: "Light Theme",
        searchString: "Light Theme",
        group: "Theme",
        icon: (
          <HugeiconsIcon
            icon={Sun02Icon}
            className="mr-3 size-4 text-muted-foreground"
          />
        ),
        action: () =>
          switchThemeWithTransition(setTheme, "light", null, "fade"),
        aliases: ["mode"],
      },
      {
        id: "theme-dark",
        title: "Dark Theme",
        searchString: "Dark Theme",
        group: "Theme",
        icon: (
          <HugeiconsIcon
            icon={MoonSlowWindIcon}
            className="mr-3 size-4 text-muted-foreground"
          />
        ),
        action: () => switchThemeWithTransition(setTheme, "dark", null, "fade"),
        aliases: ["mode"],
      },
      {
        id: "theme-system",
        title: "System Theme",
        searchString: "System Theme",
        group: "Theme",
        icon: (
          <HugeiconsIcon
            icon={LaptopIcon}
            className="mr-3 size-4 text-muted-foreground"
          />
        ),
        action: () =>
          switchThemeWithTransition(setTheme, "system", null, "fade"),
        aliases: ["mode"],
      },
    ]
  }, [setTheme])

  // Debounced search_zero_results telemetry (600ms, trimmed query >= 2 chars, deduplicated)
  React.useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) return

    const timer = setTimeout(() => {
      const q = trimmed.toLowerCase()
      const matchingStaticCount = staticItems.filter(
        (item) =>
          item.searchString.toLowerCase().includes(q) ||
          item.aliases?.some((a) => a.toLowerCase().includes(q))
      ).length

      const matchingEaseCount = easeStore
        ? searchEaseCommandCatalog({
            query: trimmed,
            presets: ALL_CANONICAL_PRESETS,
            customCurves: easeStore.getState().customCurves,
            tracks: listComponentTracks(),
            limit: 10,
          }).length
        : 0

      const totalMatches = matchingStaticCount + matchingEaseCount

      if (totalMatches === 0) {
        if (lastFiredZeroQueryRef.current !== q) {
          lastFiredZeroQueryRef.current = q
          trackEvent("search_zero_results", { query: q })
        }
      }
    }, 600)

    return () => clearTimeout(timer)
  }, [query, staticItems, easeStore])

  const handleSelect = React.useCallback(
    (id: string, url?: string, action?: () => void) => {
      saveRecent(id)
      setIsOpen(false)

      trackEvent("search_result_clicked", { targetId: id, url: url })

      if (action) {
        action()
        return
      }
      if (url) {
        if (modifier === "meta") window.open(url, "_blank")
        else if (modifier === "shift")
          navigator.clipboard.writeText(window.location.origin + url)
        else router.push(url)
      }
      setQuery("")
    },
    [modifier, router, saveRecent, setIsOpen]
  )

  const groupedStaticItems = React.useMemo(() => {
    return staticItems.reduce(
      (acc, item) => {
        if (!acc[item.group]) acc[item.group] = []
        acc[item.group].push(item)
        return acc
      },
      {} as Record<string, StaticItem[]>
    )
  }, [staticItems])

  const recentStaticItems = React.useMemo(() => {
    return recentIds
      .map((id) => staticItems.find((item) => item.id === id))
      .filter((item): item is StaticItem => item !== undefined)
  }, [recentIds, staticItems])

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open)
        if (!open) setQuery("")
      }}
    >
      <DialogContent className="overflow-hidden rounded-3xl bg-muted p-1 sm:max-w-[640px]">
        <DialogTitle className="sr-only">Command Menu</DialogTitle>
        <Command
          className="flex h-full w-full flex-col gap-2 bg-muted"
          onValueChange={setActiveValue}
          filter={(value, search) => {
            if (value.startsWith("ease-")) return 1

            // Strip any internal prefix before finding the item in static items
            const cleanId = value.replace(/^recent-/, "")
            const item = staticItems.find((i) => i.id === cleanId)

            if (!item) return 1

            const searchLower = search.toLowerCase()
            if (item.searchString.toLowerCase().includes(searchLower)) return 1
            if (
              item.aliases?.some((a) => a.toLowerCase().includes(searchLower))
            )
              return 1
            return 0
          }}
        >
          <CommandInput
            placeholder="Search components, categories, or actions..."
            value={query}
            onValueChange={setQuery}
            data-type-role="lead"
            className="rounded-2xl border-none focus:ring-0"
          />
          <div className="rounded-2xl bg-background p-2">
            <CommandList className="max-h-[55vh] scroll-py-2">
              <CommandEmpty
                data-type-role="body-sm"
                className="py-12 text-center text-muted-foreground"
              >
                <div className="flex flex-col items-center justify-center gap-2">
                  <HugeiconsIcon
                    icon={Search01Icon}
                    className="size-6 text-muted-foreground"
                  />
                  <span>No curves, components, or actions found.</span>
                </div>
              </CommandEmpty>

              {/* 🕒 RECENTLY VISITED */}
              {!query && recentStaticItems.length > 0 && (
                <CommandGroup heading="Recently Visited">
                  {recentStaticItems.map((item) => (
                    <CommandItem
                      key={`recent-${item.id}`}
                      value={`recent-${item.id}`}
                      onSelect={() =>
                        handleSelect(item.id, item.url, item.action)
                      }
                      className="flex w-full items-center px-4 py-2.5 aria-selected:bg-secondary aria-selected:text-primary"
                    >
                      <HugeiconsIcon
                        icon={Clock02Icon}
                        className="mr-3 size-4 text-muted-foreground"
                      />
                      <div className="flex flex-col items-start gap-0.5">
                        <span className="flex items-center gap-2 font-medium">
                          {item.title}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                  <CommandSeparator className="my-2" />
                </CommandGroup>
              )}

              {/* 🎨 STUDIO CURVES & COMPONENTS */}
              {easeStore && (
                <EaseCommandGroup
                  query={query}
                  easeStore={easeStore}
                  onClose={() => {
                    setIsOpen(false)
                    setQuery("")
                  }}
                />
              )}

              {/* 📚 STATIC CATALOG & ACTIONS */}
              {Object.entries(groupedStaticItems).map(([group, items]) => (
                <CommandGroup key={group} heading={group}>
                  {items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={item.id}
                      keywords={item.aliases}
                      onSelect={() =>
                        handleSelect(item.id, item.url, item.action)
                      }
                      className="flex w-full items-center px-4 py-2.5 aria-selected:bg-secondary aria-selected:text-primary"
                    >
                      {item.icon}
                      <div className="flex min-w-0 flex-col items-start gap-0.5">
                        <span className="flex items-center gap-2 truncate font-medium">
                          {item.title}
                        </span>
                      </div>
                      {item.shortcut && (
                        <span
                          data-type-role="mono-xs"
                          className="ml-auto text-muted-foreground"
                        >
                          {item.shortcut}
                        </span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </div>

          {/* FLIPPED FOOTER LAYOUT */}
          <div
            data-type-role="body-xs"
            className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-muted-foreground surface-glass-xl"
          >
            {/* LEFT SIDE: Clean ⌘K Indicator */}
            <div className="flex items-center">
              <kbd
                data-type-role="mono-xs"
                className="inline-flex h-5 shrink-0 items-center gap-1 rounded border border-border bg-background px-1.5 font-medium text-muted-foreground"
              >
                <span data-type-role="body-xs">⌘</span>K
              </kbd>
            </div>

            {/* RIGHT SIDE: Action State & Icon */}
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-foreground">
                {modifier === "meta"
                  ? "Open in New Tab"
                  : modifier === "shift"
                    ? "Copy Target URL"
                    : "Select"}
              </span>

              {/* Dynamic Action Icons */}
              {modifier === "meta" ? (
                <HugeiconsIcon
                  icon={CommandIcon}
                  className="size-3.5 text-primary"
                />
              ) : modifier === "shift" ? (
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="size-3.5 -rotate-90 text-primary"
                />
              ) : (
                <HugeiconsIcon
                  icon={ArrowMoveDownLeftIcon}
                  className="size-3.5 text-foreground"
                />
              )}
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
