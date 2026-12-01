import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import packageJson from "@/package.json"
import { BrandSlab } from "@/components/studio/common/brand-slab"

describe("BrandSlab", () => {
  it("renders pure brand lockup elements and architectural index tab", () => {
    render(<BrandSlab />)
    const expectedVersion = `v${(process.env.NEXT_PUBLIC_APP_VERSION || packageJson.version).replace(/^v/, "")}`
    expect(screen.getByText("Ease")).toBeDefined()
    expect(screen.getByText(expectedVersion)).toBeDefined()
    expect(screen.getByText("A tool by")).toBeDefined()
    expect(screen.getByText("Satisium")).toBeDefined()
  })
})
