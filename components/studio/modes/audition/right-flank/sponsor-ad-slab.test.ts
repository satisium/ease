import { describe, expect, it } from "vitest"
import {
  isSponsorSlotActive,
  resolveSponsorSlot,
  type SponsorSlot,
} from "./sponsor-ad-slab"

const NOW = new Date("2026-12-23T12:00:00.000Z")

function makeSlot(overrides: Partial<SponsorSlot>): SponsorSlot {
  return {
    id: "slot-1",
    scope: "ecosystem:satisium",
    placement: "sponsor-slab",
    title: "Test Sponsor",
    description: "Test description",
    cta: "Visit",
    href: "https://example.com",
    activeFrom: "2026-12-01T00:00:00.000Z",
    activeUntil: "2026-12-31T23:59:59.000Z",
    ...overrides,
  }
}

describe("sponsor slot resolution", () => {
  it("checks activeFrom <= now <= activeUntil", () => {
    expect(isSponsorSlotActive(makeSlot({}), NOW)).toBe(true)
    expect(
      isSponsorSlotActive(
        makeSlot({
          activeFrom: "2026-12-24T00:00:00.000Z",
          activeUntil: "2026-12-31T00:00:00.000Z",
        }),
        NOW
      )
    ).toBe(false)
    expect(
      isSponsorSlotActive(
        makeSlot({
          activeFrom: "2026-11-01T00:00:00.000Z",
          activeUntil: "2026-12-22T23:59:59.000Z",
        }),
        NOW
      )
    ).toBe(false)
  })

  it("prefers product:ease over group:design and ecosystem:satisium", () => {
    const manifest = {
      schemaVersion: 1,
      updatedAt: "2026-12-23",
      slots: [
        makeSlot({ id: "eco", scope: "ecosystem:satisium" }),
        makeSlot({ id: "grp", scope: "group:design" }),
        makeSlot({ id: "prd", scope: "product:ease" }),
      ],
    }

    expect(resolveSponsorSlot(manifest, NOW)?.id).toBe("prd")
  })

  it("falls back to group:design when product:ease is inactive or missing", () => {
    const manifest = {
      schemaVersion: 1,
      updatedAt: "2026-12-23",
      slots: [
        makeSlot({ id: "eco", scope: "ecosystem:satisium" }),
        makeSlot({ id: "grp", scope: "group:design" }),
        makeSlot({
          id: "prd-expired",
          scope: "product:ease",
          activeUntil: "2026-12-20T00:00:00.000Z",
        }),
      ],
    }

    expect(resolveSponsorSlot(manifest, NOW)?.id).toBe("grp")
  })

  it("falls back to ecosystem:satisium when higher scopes are missing", () => {
    const manifest = {
      schemaVersion: 1,
      updatedAt: "2026-12-23",
      slots: [makeSlot({ id: "eco", scope: "ecosystem:satisium" })],
    }

    expect(resolveSponsorSlot(manifest, NOW)?.id).toBe("eco")
  })

  it("returns null for empty slots or invalid manifest", () => {
    expect(
      resolveSponsorSlot(
        { schemaVersion: 1, updatedAt: "2026-12-23", slots: [] },
        NOW
      )
    ).toBeNull()
    expect(resolveSponsorSlot(null, NOW)).toBeNull()
    expect(
      resolveSponsorSlot({ schemaVersion: 2, slots: [makeSlot({})] }, NOW)
    ).toBeNull()
  })
})
