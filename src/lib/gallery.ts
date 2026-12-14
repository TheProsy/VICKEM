export const GALLERY_TAG = "vickem-gallery"

export const GALLERY_GROUPS = ["Farm", "Poultry", "Eggs", "Daily Activities"] as const

export type GalleryGroup = (typeof GALLERY_GROUPS)[number]

export interface GalleryMedia {
  id: string
  kind: "image" | "video"
  url: string
  thumbUrl: string
  caption: string
  group: GalleryGroup
  createdAt: string
}

const GROUP_TAGS: Record<GalleryGroup, string> = {
  Farm: "group_farm",
  Poultry: "group_poultry",
  Eggs: "group_eggs",
  "Daily Activities": "group_daily-activities",
}

export function normaliseGalleryGroup(value: unknown): GalleryGroup | null {
  if (typeof value !== "string") return null
  return GALLERY_GROUPS.includes(value as GalleryGroup) ? (value as GalleryGroup) : null
}

export function groupTag(group: GalleryGroup): string {
  return GROUP_TAGS[group]
}

export function groupFromTags(tags: unknown): GalleryGroup {
  const list = Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === "string") : []
  for (const group of GALLERY_GROUPS) {
    if (list.includes(GROUP_TAGS[group])) return group
  }
  return "Farm"
}

export function sanitiseCaption(value: unknown, max = 120): string {
  if (typeof value !== "string") return ""
  return value
    .replace(/[\\|=]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
}

function cloudinaryBase(cloudName: string): string {
  return `https://res.cloudinary.com/${cloudName}`
}

export function galleryImageThumb(cloudName: string, publicId: string): string {
  return `${cloudinaryBase(cloudName)}/image/upload/c_fill,ar_4:3,w_900,f_auto,q_auto/${publicId}`
}

export function galleryImageFull(cloudName: string, publicId: string): string {
  return `${cloudinaryBase(cloudName)}/image/upload/c_limit,w_1600,f_auto,q_auto/${publicId}`
}

export function galleryVideoPoster(cloudName: string, publicId: string): string {
  return `${cloudinaryBase(cloudName)}/video/upload/c_fill,ar_4:3,w_900,so_0,q_auto/${publicId}.jpg`
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function captionFromContext(context: unknown): string {
  const raw = asRecord(context)
  const custom = raw.custom ? asRecord(raw.custom) : raw
  return sanitiseCaption(custom.caption)
}

export function galleryMediaFromResource(
  resource: unknown,
  cloudName: string
): GalleryMedia | null {
  const row = asRecord(resource)
  const publicId = typeof row.public_id === "string" ? row.public_id : ""
  const kind =
    row.resource_type === "video" ? "video" : row.resource_type === "image" ? "image" : null
  if (!publicId || !kind) return null
  if (typeof row.type === "string" && row.type !== "upload") return null
  const secureUrl = typeof row.secure_url === "string" ? row.secure_url : ""
  if (!secureUrl) return null

  return {
    id: publicId,
    kind,
    url: secureUrl,
    thumbUrl:
      kind === "video"
        ? galleryVideoPoster(cloudName, publicId)
        : galleryImageThumb(cloudName, publicId),
    caption: captionFromContext(row.context),
    group: groupFromTags(row.tags),
    createdAt:
      typeof row.created_at === "string" && row.created_at
        ? row.created_at
        : new Date().toISOString(),
  }
}

export function galleryMediaFromUpload(
  payload: unknown,
  cloudName: string,
  group: GalleryGroup,
  caption: string
): GalleryMedia | null {
  const media = galleryMediaFromResource(payload, cloudName)
  if (!media) return null
  return {
    ...media,
    group,
    caption: sanitiseCaption(caption) || media.caption,
  }
}
