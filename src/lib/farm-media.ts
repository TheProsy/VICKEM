import manifest from "./media-manifest.json"
import type { GalleryGroup } from "./gallery"

export type MediaOrientation = "landscape" | "portrait"

export interface FarmPhoto {
  kind: "image"
  slug: string
  src: string
  group: GalleryGroup
  caption: string
  alt: string
  orientation: MediaOrientation
}

export interface FarmVideo {
  kind: "video"
  slug: string
  src: string
  poster: string
  posterSmall: string
  group: GalleryGroup
  caption: string
  alt: string
  orientation: MediaOrientation
  duration: number
  width: number
  height: number
}

export type FarmMediaItem = FarmPhoto | FarmVideo

const photoEntries: FarmPhoto[] = manifest.photos.map((photo) => ({
  kind: "image",
  slug: photo.slug,
  src: `/images/${photo.slug}.jpg`,
  group: photo.group as GalleryGroup,
  caption: photo.caption,
  alt: photo.alt,
  orientation: photo.orientation as MediaOrientation,
}))

const videoEntries: FarmVideo[] = manifest.videos.map((video) => ({
  kind: "video",
  slug: video.slug,
  src: `/videos/${video.slug}.mp4`,
  poster: `/videos/posters/${video.slug}.webp`,
  posterSmall: `/videos/posters/${video.slug}-sm.webp`,
  group: video.group as GalleryGroup,
  caption: video.caption,
  alt: video.alt,
  orientation: video.orientation as MediaOrientation,
  duration: Number(video.duration ?? 0),
  width: Number(video.width ?? 0),
  height: Number(video.height ?? 0),
}))

export const farmPhotos = photoEntries
export const farmVideos = videoEntries

const photosBySlug = new Map(photoEntries.map((photo) => [photo.slug, photo]))
const videosBySlug = new Map(videoEntries.map((video) => [video.slug, video]))

export function photoBySlug(slug: string): FarmPhoto {
  const photo = photosBySlug.get(slug)
  if (!photo) throw new Error(`Unknown farm photo: ${slug}`)
  return photo
}

export function videoBySlug(slug: string): FarmVideo {
  const video = videosBySlug.get(slug)
  if (!video) throw new Error(`Unknown farm video: ${slug}`)
  return video
}

const GALLERY_ORDER = [
  "layers-row-pan",
  "eggs-trays-stacked",
  "hen-portrait",
  "layer-house-wide",
  "eggs-trays-close",
  "attendant-at-work",
  "layer-house-rows",
  "hen-vertical",
  "eggs-trays-detail",
  "hen-cage-close",
  "layer-house-pan",
  "white-birds-close",
  "layer-house-aisle",
  "eggs-trays-pan",
  "hen-closeup-red",
  "farm-walkthrough",
  "layer-house-view",
  "hens-feeding-close",
  "white-birds-row",
  "hens-feeding",
  "hens-house-close",
  "layer-house-line",
  "eggs-trays-closeup",
  "hens-row",
  "feeding-row-pan",
  "layer-house-lights",
  "hens-cage-close",
  "layer-house-lamps",
  "hens-vertical-close",
  "cages-row",
  "cages-close-pan",
  "layer-house-long",
  "hen-blue-light",
  "white-birds-group",
  "hens-trough",
  "cages-feed-line",
  "hen-alert",
]

const allBySlug = new Map<string, FarmMediaItem>([
  ...photoEntries.map((photo) => [photo.slug, photo] as const),
  ...videoEntries.map((video) => [video.slug, video] as const),
])

export const farmGallery: FarmMediaItem[] = GALLERY_ORDER.map((slug) =>
  allBySlug.get(slug)
).filter((item): item is FarmMediaItem => Boolean(item))

export const farmMediaCount = farmGallery.length

export function formatClipDuration(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(whole / 60)
  const rest = whole % 60
  return `${minutes}:${rest.toString().padStart(2, "0")}`
}
