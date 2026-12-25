import { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/config"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt"],
        disallow: ["/api/", "/test/", "/embed/", "/preview/"],
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
          "Applebot-Extended",
        ],
        allow: ["/", "/llms.txt"],
        disallow: ["/api/", "/test/", "/embed/", "/preview/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
