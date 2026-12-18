import { execFile } from "node:child_process"
import { mkdir, readFile, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { promisify } from "node:util"
import sharp from "sharp"

const run = promisify(execFile)
const ROOT = process.cwd()
const MANIFEST = path.join(ROOT, "src", "lib", "media-manifest.json")
const SOURCE_DIRS = [path.join(ROOT, "media-src", "videos"), path.join(ROOT, "public", "images")]
const OUTPUT_DIR = path.join(ROOT, "public", "videos")
const POSTER_DIR = path.join(OUTPUT_DIR, "posters")
const TMP_DIR = path.join(ROOT, ".media-tmp")
const CRF = "29"

const FFMPEG =
  process.env.FFMPEG_PATH ||
  (await commandPath("ffmpeg")) ||
  fail("ffmpeg was not found. Install ffmpeg or set FFMPEG_PATH.")
const FFPROBE =
  process.env.FFPROBE_PATH ||
  (await commandPath("ffprobe")) ||
  fail("ffprobe was not found. Install ffprobe or set FFPROBE_PATH.")

function fail(message) {
  console.error(message)
  process.exit(1)
}

async function commandPath(command) {
  try {
    const { stdout } = await run(process.platform === "win32" ? "where.exe" : "which", [command])
    return stdout.split(/\r?\n/)[0].trim() || null
  } catch {
    return null
  }
}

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
    `Missing source video "${file}". Put the original in media-src/videos/ and run npm run videos again.`
  )
}

async function probe(file) {
  const { stdout } = await run(FFPROBE, [
    "-v",
    "error",
    "-show_entries",
    "format=duration:stream=width,height",
    "-select_streams",
    "v:0",
    "-of",
    "json",
    file,
  ])
  const data = JSON.parse(stdout)
  const stream = data.streams?.[0] ?? {}
  return {
    duration: Number(data.format?.duration ?? 0),
    width: Number(stream.width ?? 0),
    height: Number(stream.height ?? 0),
  }
}

await mkdir(OUTPUT_DIR, { recursive: true })
await mkdir(POSTER_DIR, { recursive: true })
await mkdir(TMP_DIR, { recursive: true })

const manifest = JSON.parse(await readFile(MANIFEST, "utf8"))

for (const video of manifest.videos) {
  const source = await sourceFor(video.source)
  const portrait = video.orientation === "portrait"
  const scale = portrait ? "scale=720:1280:flags=lanczos" : "scale=1280:720:flags=lanczos"
  const enhance =
    "hqdn3d=3:3:12:12,eq=contrast=1.04:saturation=1.06:brightness=0.005,unsharp=5:5:0.35:3:3:0"

  const output = path.join(OUTPUT_DIR, `${video.slug}.mp4`)
  const args = ["-v", "error", "-y", "-ss", String(video.start ?? 0)]
  if (Number.isFinite(video.end) && video.end > (video.start ?? 0)) {
    args.push("-to", String(video.end))
  }
  args.push(
    "-i",
    source,
    "-an",
    "-vf",
    `${scale},${enhance}`,
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    CRF,
    "-profile:v",
    "high",
    "-level",
    portrait ? "4.0" : "3.1",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-g",
    "60",
    "-keyint_min",
    "60",
    "-sc_threshold",
    "0",
    output
  )

  await run(FFMPEG, args, { maxBuffer: 1024 * 1024 * 8 })
  const info = await probe(output)
  video.duration = Number(info.duration.toFixed(1))
  video.width = info.width
  video.height = info.height

  const posterPng = path.join(TMP_DIR, `${video.slug}.png`)
  await run(FFMPEG, [
    "-v",
    "error",
    "-y",
    "-ss",
    String(video.posterTime ?? 1),
    "-i",
    output,
    "-frames:v",
    "1",
    posterPng,
  ])

  const fullPoster = path.join(POSTER_DIR, `${video.slug}.webp`)
  const smallPoster = path.join(POSTER_DIR, `${video.slug}-sm.webp`)
  await sharp(posterPng)
    .modulate({ saturation: 1.04 })
    .sharpen({ sigma: 0.5 })
    .webp({ quality: 76, effort: 5 })
    .toFile(fullPoster)
  await sharp(posterPng)
    .resize({ width: portrait ? 480 : 640 })
    .webp({ quality: 72, effort: 5 })
    .toFile(smallPoster)

  const sizeKb = Math.round((await stat(output)).size / 1024)
  console.log(
    `video  ${video.slug.padEnd(24)} ${info.width}x${info.height}  ${video.duration}s  ${sizeKb} KB`
  )
}

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`, "utf8")
console.log(`\nTranscoded ${manifest.videos.length} muted, web-optimised videos into public/videos`)
