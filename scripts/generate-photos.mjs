import { mkdir, readdir, writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const ROOT = process.cwd()
const SOURCE_DIR = path.join(ROOT, "public", "images")
const OUTPUT_DIR = path.join(SOURCE_DIR, "photos")
const REGISTRY = path.join(ROOT, "src", "lib", "photos.ts")
const WIDTHS = [480, 768, 1080, 1400]
const QUALITY = 72

await mkdir(OUTPUT_DIR, { recursive: true })

const files = (await readdir(SOURCE_DIR)).filter((file) => file.endsWith(".jpg"))
const entries = []

for (const file of files.sort()) {
  const name = file.replace(/\.jpg$/, "")
  const source = path.join(SOURCE_DIR, file)
  const meta = await sharp(source).metadata()
  const widths = WIDTHS.filter((width) => width <= (meta.width ?? 0))
  if (widths.length === 0) widths.push(meta.width ?? 1400)

  for (const width of widths) {
    await sharp(source)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 4 })
      .toFile(path.join(OUTPUT_DIR, `${name}-${width}.webp`))
  }

  const blurBuffer = await sharp(source)
    .rotate()
    .resize({ width: 32 })
    .webp({ quality: 35 })
    .toBuffer()

  const fallbackWidth = widths[Math.min(2, widths.length - 1)]
  const srcSet = widths
    .map((width) => `/images/photos/${name}-${width}.webp ${width}w`)
    .join(", ")

  entries.push({
    name,
    fallback: `/images/photos/${name}-${fallbackWidth}.webp`,
    srcSet,
    blur: `data:image/webp;base64,${blurBuffer.toString("base64")}`,
  })
}

const body = entries
  .map(
    (entry) => `  ${JSON.stringify(entry.name)}: {
    fallback: ${JSON.stringify(entry.fallback)},
    srcSet: ${JSON.stringify(entry.srcSet)},
    blur: ${JSON.stringify(entry.blur)},
  },`
  )
  .join("\n")

const registry = `export interface PhotoSource {
  fallback: string
  srcSet: string
  blur: string
}

const PHOTOS: Record<string, PhotoSource> = {
${body}
}

export function photoFor(src: string): PhotoSource {
  const name = src.replace(/^.*\\//, "").replace(/\\.jpg$/, "")
  return PHOTOS[name] ?? PHOTOS["hero-hen"]
}
`

await writeFile(REGISTRY, registry, "utf8")
console.log(`Generated ${entries.length} photo sets in ${OUTPUT_DIR}`)
