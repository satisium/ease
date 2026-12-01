import fs from "node:fs"
import http from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, "..", "out")
const PORT = Number(process.env.PORT ?? 3000)

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".otf": "font/otf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
}

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0])
  const rel = clean.replace(/^\/+/, "")
  const candidates = [
    path.join(OUT_DIR, rel),
    path.join(OUT_DIR, rel, "index.html"),
    path.join(OUT_DIR, `${rel}.html`),
  ]
  for (const candidate of candidates) {
    const resolved = path.resolve(candidate)
    if (!resolved.startsWith(OUT_DIR)) continue
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return resolved
    }
  }
  return null
}

const server = http.createServer((req, res) => {
  const filePath = resolveFile(req.url ?? "/")
  if (!filePath) {
    const notFound = path.join(OUT_DIR, "404.html")
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" })
    fs.createReadStream(notFound).pipe(res)
    return
  }
  const ext = path.extname(filePath).toLowerCase()
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
  })
  fs.createReadStream(filePath).pipe(res)
})

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Serving static out/ at http://127.0.0.1:${PORT}`)
})
