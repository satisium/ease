import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { readFile } from "fs/promises"
import path from "path"
import { logger } from "@/lib/logger"

export const dynamic = "force-static"

async function loadFont() {
  const fontPath = path.join(
    process.cwd(),
    "public",
    "PlusJakartaSans-Bold.ttf"
  )
  return await readFile(fontPath)
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)

    // Dynamic Context
    const rawTitle = searchParams.get("title") || "Ease by Satisium"
    const fontData = await loadFont()

    // Satisium Custom Palette & Tokens
    const COLOR_BACKGROUND = "#f8f8f8"
    const COLOR_CARD = "#090809"
    const COLOR_FOREGROUND = "#f8f8f8"
    const COLOR_PRIMARY = "#f2470c"
    const COLOR_MUTED = "#8f8f8f"
    const COLOR_BORDER = "rgba(255, 255, 255, 0.25)" // Slim-thick defined border

    const isEaseBySatisium =
      rawTitle.includes("Ease by Satisium") ||
      rawTitle === "Ease | Satisium" ||
      rawTitle === "Ease"

    return new ImageResponse(
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          backgroundColor: COLOR_BACKGROUND,
          padding: "40px",
          fontFamily: '"Plus Jakarta Sans"',
        }}
      >
        {/* INNER MONOCHROMATIC CARD WITH SLIM-THICK ROUNDED BORDER */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            borderRadius: "32px",
            backgroundColor: COLOR_CARD,
            border: `4px solid ${COLOR_BORDER}`,
            boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
            padding: "64px",
          }}
        >
          {/* Top Left: Logo + Ease */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "20px",
            }}
          >
            {/* Satisium flat 3-piece opposing basketball-seam squircle [Violet, Amber, Amber] */}
            <svg width="58" height="58" viewBox="0 0 108 108" fill="none">
              <defs>
                <clipPath id="satisium-og-sq">
                  <path d="M 43 0 H 65 C 83.5 0 93.2 4.0 98.6 9.4 C 104.0 14.8 108 24.5 108 43 V 65 C 108 83.5 104.0 93.2 98.6 98.6 C 93.2 104.0 83.5 108 65 108 H 43 C 24.5 108 14.8 104.0 9.4 98.6 C 4.0 93.2 0 83.5 0 65 V 43 C 0 24.5 4.0 14.8 9.4 9.4 C 14.8 4.0 24.5 0 43 0 Z" />
                </clipPath>
              </defs>
              <g clipPath="url(#satisium-og-sq)">
                <path
                  d="M 28 -28 A 108 108 0 0 0 136 80 L 260 80 L 260 -260 L 28 -260 Z"
                  fill="#946BF5"
                />
                <path
                  d="M 19.5 -28 A 116.5 116.5 0 0 0 136 88.5 L 260 88.5 L 260 260 L 48.5 260 L 48.5 136 A 76.5 76.5 0 0 0 -28 59.5 L -260 59.5 L -260 -260 L 19.5 -260 Z"
                  fill="#F2C45A"
                />
                <path
                  d="M -28 68 A 68 68 0 0 1 40 136 L 40 260 L -260 260 L -260 68 Z"
                  fill="#F2C45A"
                />
              </g>
            </svg>

            <span
              style={{
                color: COLOR_FOREGROUND,
                fontSize: 42,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              Ease
            </span>
          </div>

          {/* Bottom Left: Maker Lineage Attribution */}
          {isEaseBySatisium ? (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: "12px",
              }}
            >
              <span
                style={{
                  color: COLOR_MUTED,
                  fontSize: 42,
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                }}
              >
                A tool by
              </span>
              <span
                style={{
                  color: COLOR_PRIMARY,
                  fontSize: 42,
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                }}
              >
                Satisium
              </span>
            </div>
          ) : (
            <span
              style={{
                color: COLOR_FOREGROUND,
                fontSize: 48,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
              }}
            >
              {rawTitle}
            </span>
          )}
        </div>
      </div>,
      {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: "Plus Jakarta Sans",
            data: fontData,
            style: "normal",
            weight: 700,
          },
        ],
      }
    )
  } catch (e) {
    logger.error("Failed to generate OG image", e)
    return new Response("Failed to generate image", { status: 500 })
  }
}
