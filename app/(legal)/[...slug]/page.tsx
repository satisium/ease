import fs from "node:fs"
import path from "node:path"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import * as React from "react"

import { LegalConsentControl } from "@/components/layout/legal-consent-control"
import { LegalFooter } from "@/components/layout/legal-footer"
import { LegalHeader } from "@/components/layout/legal-header"
import { LEGAL } from "@/lib/legal"
import { buildMetadata } from "@/lib/metadata"

interface PageProps {
  params: Promise<{ slug: string[] }>
}

interface TocItem {
  id: string
  label: string
}

const VALID_SLUGS = ["privacy", "terms", "cookies"] as const
type LegalSlug = (typeof VALID_SLUGS)[number]

function isLegalSlug(value: string): value is LegalSlug {
  return (VALID_SLUGS as readonly string[]).includes(value)
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
}

function cleanTocLabel(text: string): string {
  return text.replace(/^\d+\.\s*/, "")
}

function getLegalDoc(slug: string) {
  if (!isLegalSlug(slug)) return null
  const filePath = path.join(process.cwd(), "content/legal", `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null

  const raw = fs.readFileSync(filePath, "utf-8")
  const frontmatterMatch = raw.match(
    /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/
  )
  if (!frontmatterMatch) return null

  const frontmatterRaw = frontmatterMatch[1]
  const content = frontmatterMatch[2].trim()

  const title = frontmatterRaw.match(/title:\s*(.*)/)?.[1]?.trim() ?? "Legal"
  const description =
    frontmatterRaw.match(/description:\s*(.*)/)?.[1]?.trim() ?? ""

  return { title, description, content }
}

function parseInline(text: string): React.ReactNode[] {
  const regex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g
  const parts: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(<strong key={match.index}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(<code key={match.index}>{token.slice(1, -1)}</code>)
    } else if (token.startsWith("[") && token.includes("](")) {
      const linkMatch = token.match(/\[([^\]]+)\]\(([^)]+)\)/)
      if (linkMatch) {
        parts.push(
          <a key={match.index} href={linkMatch[2]}>
            {linkMatch[1]}
          </a>
        )
      }
    } else if (token.includes("@")) {
      parts.push(
        <a key={match.index} href={`mailto:${token}`}>
          {token}
        </a>
      )
    }
    lastIndex = regex.lastIndex
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim())
}

function isTableSeparator(line: string): boolean {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim())
}

function renderMarkdownBlocks(content: string): {
  elements: React.ReactNode[]
  toc: TocItem[]
} {
  const lines = content.split(/\r?\n/)
  const elements: React.ReactNode[] = []
  const toc: TocItem[] = []
  let currentList: string[] = []
  let currentParagraph: string[] = []
  let currentTable: string[] = []

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      const text = currentParagraph.join(" ")
      elements.push(<p key={`p-${elements.length}`}>{parseInline(text)}</p>)
      currentParagraph = []
    }
  }

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`ul-${elements.length}`}>
          {currentList.map((item, idx) => (
            <li key={idx}>{parseInline(item)}</li>
          ))}
        </ul>
      )
      currentList = []
    }
  }

  const flushTable = () => {
    if (currentTable.length >= 2 && isTableSeparator(currentTable[1])) {
      const headers = parseTableRow(currentTable[0])
      const rows = currentTable.slice(2).map(parseTableRow)
      elements.push(
        <React.Fragment key={`tbl-${elements.length}`}>
          {/* Tablet & Desktop Table */}
          <div className="typeset-table-wrap hidden md:block">
            <table>
              <thead>
                <tr>
                  {headers.map((header, idx) => (
                    <th key={idx}>{parseInline(header)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    {row.map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className={
                          cellIdx === 1 || cellIdx === 3
                            ? "whitespace-nowrap"
                            : undefined
                        }
                      >
                        {parseInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards (zero horizontal clipping) */}
          <div data-type-resume className="my-5 space-y-2.5 md:hidden">
            {rows.map((row, rowIdx) => (
              <div key={rowIdx} className="space-y-1.5 rounded-xl bg-muted p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span data-type-role="label" className="text-foreground">
                    {parseInline(row[0] ?? "")}
                  </span>
                  {row[3] ? (
                    <span
                      data-type-role="caption"
                      className="rounded-md bg-background px-2 py-0.5 text-muted-foreground"
                    >
                      {row[3]}
                    </span>
                  ) : null}
                </div>
                {row[2] ? (
                  <p data-type-role="body-sm" className="text-muted-foreground">
                    {parseInline(row[2])}
                  </p>
                ) : null}
                {row[1] ? (
                  <p data-type-role="body-xs" className="text-muted-foreground">
                    Storage: {row[1]}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </React.Fragment>
      )
    }
    currentTable = []
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) {
      flushParagraph()
      flushList()
      flushTable()
      continue
    }

    if (line.startsWith("|")) {
      flushParagraph()
      flushList()
      currentTable.push(line)
      continue
    }

    flushTable()

    if (line.startsWith("# ")) {
      flushParagraph()
      flushList()
      elements.push(
        <div key={`h1-${elements.length}`} className="mb-8">
          <h1>{line.slice(2)}</h1>
          <p
            data-type-resume
            data-type-role="body-xs"
            className="mt-2 text-muted-foreground"
          >
            Last updated: <time dateTime={LEGAL.updated}>{LEGAL.updated}</time>
          </p>
        </div>
      )
    } else if (line.startsWith("## ")) {
      flushParagraph()
      flushList()
      const headingText = line.slice(3)
      const id = slugifyHeading(headingText)
      toc.push({ id, label: cleanTocLabel(headingText) })
      elements.push(
        <h2 key={`h2-${elements.length}`} id={id} className="scroll-mt-24">
          {headingText}
        </h2>
      )
    } else if (line.startsWith("### ")) {
      flushParagraph()
      flushList()
      elements.push(<h3 key={`h3-${elements.length}`}>{line.slice(4)}</h3>)
    } else if (line.startsWith("- ")) {
      flushParagraph()
      currentList.push(line.slice(2))
    } else {
      flushList()
      currentParagraph.push(line)
    }
  }

  flushParagraph()
  flushList()
  flushTable()
  return { elements, toc }
}

export async function generateStaticParams() {
  return VALID_SLUGS.map((slug) => ({ slug: [slug] }))
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params
  const slug = params.slug?.[0]
  if (!slug) return {}

  const doc = getLegalDoc(slug)
  if (!doc) return {}

  return buildMetadata({
    title: doc.title,
    description: doc.description,
    path: `/${slug}`,
    image: `https://assets.satisium.com/ease/og/v2/${isLegalSlug(slug) ? slug : "home"}.png`,
  })
}

export default async function LegalPage(props: PageProps) {
  const params = await props.params
  const slug = params.slug?.[0]
  if (!slug || !isLegalSlug(slug)) {
    notFound()
  }

  const doc = getLegalDoc(slug)
  if (!doc) {
    notFound()
  }

  const { elements, toc } = renderMarkdownBlocks(doc.content)

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 sm:px-8 sm:py-12 lg:flex lg:items-start lg:justify-between lg:gap-12 lg:px-10 lg:py-14">
      <LegalHeader activeSlug={slug} />

      <main className="mx-auto w-full max-w-2xl min-w-0 flex-1">
        <article className="typeset">{elements}</article>
        {slug === "cookies" ? <LegalConsentControl /> : null}
        <LegalFooter />
      </main>

      <aside
        aria-label="On this page"
        className="hidden lg:sticky lg:top-14 lg:block lg:w-44 lg:shrink-0 lg:self-start"
      >
        <p
          data-type-role="body-xs"
          className="mb-3 font-medium text-foreground"
        >
          On this page
        </p>
        <nav className="flex flex-col gap-2">
          {toc.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-type-role="body-xs"
              className="text-muted-foreground motion-micro hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>
    </div>
  )
}
