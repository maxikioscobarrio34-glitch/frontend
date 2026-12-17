/**
 * Genera iconos PNG PWA desde public/icon.svg
 * Uso: node scripts/generate-pwa-icons.mjs
 */
import sharp from "sharp"
import { mkdir, readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, "..")
const svgPath = path.join(root, "public", "icon.svg")
const outDir = path.join(root, "public", "pwa")

const sizes = [
  { name: "icon-192.png", size: 192, padding: 0 },
  { name: "icon-512.png", size: 512, padding: 0 },
  { name: "maskable-192.png", size: 192, padding: 0.18 },
  { name: "maskable-512.png", size: 512, padding: 0.18 },
  { name: "apple-touch-icon.png", size: 180, padding: 0.08 },
]

async function render({ name, size, padding }) {
  const svg = await readFile(svgPath)
  const inner = Math.round(size * (1 - padding * 2))
  const offset = Math.round((size - inner) / 2)

  const icon = await sharp(svg).resize(inner, inner, { fit: "contain" }).png().toBuffer()

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 10, g: 47, b: 40, alpha: 1 },
    },
  })
    .composite([{ input: icon, left: offset, top: offset }])
    .png()
    .toFile(path.join(outDir, name))

  console.log(`✓ ${name} (${size}x${size})`)
}

await mkdir(outDir, { recursive: true })
for (const spec of sizes) {
  await render(spec)
}
console.log("Iconos PWA listos en public/pwa/")
