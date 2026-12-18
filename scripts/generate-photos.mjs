import { mkdir, readFile, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const ROOT = process.cwd()
const MANIFEST = path.join(ROOT, "src", "lib", "media-manifest.json")
const SOURCE_DIRS = [path.join(ROOT, "media-src", "photos"), path.join(ROOT, "public", "images")]
const OUTPUT_DIR = path.join(ROOT, "public", "images", "photos")
const REGISTRY = path.join(ROOT, "src", "lib", "photos.ts")
const OG_IMAGE = path.join(ROOT, "public", "images", "og-cover.jpg")
const OG_SLUG = "eggs-trays-stacked"
const WIDTHS = [480, 768, 1080, 1400]
const QUALITY = 76

async function exists(file) {
  try {
    await stat(file)
    return true
  } catch {
    return false
  }
}

async function sourceFor(file) {
  for (const dir of SOURCE_DIRS) {
    const candidate = path.join(dir, file)
    if (await exists(candidate)) return candidate
  }
  throw new Error(
    `Missing source photo "${file}". Put the original in media-src/photos/ and run npm run photos again.`
  )
}

await mkdir(OUTPUT_DIR, { recursive: true })

const manifest = JSON.parse(await readFile(MANIFEST, "utf8"))
const entries = []
let ogSource = null

for (const photo of manifest.photos) {
  const source = await sourceFor(photo.source)
  if (photo.slug === OG_SLUG) ogSource = source

  const meta = await sharp(source).metadata()
  const widths = WIDTHS.filter((width) => width <= (meta.width ?? 0))
  if (widths.length === 0) widths.push(meta.width ?? 1400)

  for (const width of widths) {
    await sharp(source)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .modulate({ saturation: 1.03, brightness: 1.01 })
      .sharpen({ sigma: 0.5 })
      .webp({ quality: QUALITY, effort: 5, smartSubsample: true })
      .toFile(path.join(OUTPUT_DIR, `${photo.slug}-${width}.webp`))
  }

  const blurBuffer = await sharp(source)
    .rotate()
    .resize({ width: 32 })
    .webp({ quality: 35 })
    .toBuffer()

  const fallbackWidth = widths[Math.min(2, widths.length - 1)]
  const srcSet = widths
    .map((width) => `/images/photos/${photo.slug}-${width}.webp ${width}w`)
    .join(", ")

  entries.push({
    slug: photo.slug,
    fallback: `/images/photos/${photo.slug}-${fallbackWidth}.webp`,
    srcSet,
    blur: `data:image/webp;base64,${blurBuffer.toString("base64")}`,
  })

  console.log(`photo  ${photo.slug.padEnd(28)} ${widths.join(", ")}w`)
}

if (ogSource) {
  await sharp(ogSource)
    .rotate()
    .resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })
    .modulate({ saturation: 1.04 })
    .sharpen({ sigma: 0.6 })
    .jpeg({ quality: 84, mozjpeg: true, progressive: true })
    .toFile(OG_IMAGE)
  console.log(`og     ${path.relative(ROOT, OG_IMAGE)}`)
}

const body = entries
  .map(
    (entry) => `  ${JSON.stringify(entry.slug)}: {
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

export const PHOTO_SLUGS = Object.keys(PHOTOS) as Array<keyof typeof PHOTOS>

export function photoFor(src: string): PhotoSource {
  const name = src.replace(/^.*\\//, "").replace(/\\.(jpg|jpeg|png|webp)$/i, "")
  return PHOTOS[name] ?? PHOTOS["eggs-trays-stacked"] ?? Object.values(PHOTOS)[0]
}
`

await writeFile(REGISTRY, registry, "utf8")
console.log(`\nGenerated ${entries.length} responsive photo sets in public/images/photos`)
