import { createHash } from "node:crypto"
import {
  GALLERY_TAG,
  galleryMediaFromResource,
  groupTag,
  sanitiseCaption,
  type GalleryGroup,
  type GalleryMedia,
} from "./gallery"

const API_BASE = "https://api.cloudinary.com/v1_1"

export const GALLERY_CACHE_TAG = "gallery-media"

type CloudinaryConfig = {
  cloudName: string
  apiKey: string
  apiSecret: string
}

function cloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim()
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim()
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim()
  if (!cloudName || !apiKey || !apiSecret) return null
  return { cloudName, apiKey, apiSecret }
}

export function isGalleryStorageConfigured(): boolean {
  return cloudinaryConfig() !== null
}

function basicAuth(config: CloudinaryConfig): string {
  return `Basic ${Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString("base64")}`
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json()
  } catch {
    return null
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function asRows(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.map((row) => asRecord(row)) : []
}

async function listByType(
  config: CloudinaryConfig,
  resourceType: "image" | "video"
): Promise<GalleryMedia[]> {
  const url = `${API_BASE}/${config.cloudName}/resources/${resourceType}/tags/${encodeURIComponent(
    GALLERY_TAG
  )}?max_results=200&context=true&tags=true&direction=desc`
  try {
    const res = await fetch(url, {
      headers: { Authorization: basicAuth(config) },
      next: { revalidate: 300, tags: [GALLERY_CACHE_TAG] },
    })
    if (!res.ok) return []
    const payload = await readJson(res)
    return asRows(asRecord(payload).resources)
      .map((row) => galleryMediaFromResource(row, config.cloudName))
      .filter((media): media is GalleryMedia => media !== null)
  } catch {
    return []
  }
}

export async function listGalleryMedia(): Promise<GalleryMedia[]> {
  const config = cloudinaryConfig()
  if (!config) return []
  const [images, videos] = await Promise.all([
    listByType(config, "image"),
    listByType(config, "video"),
  ])
  return [...images, ...videos].sort(
    (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
  )
}

export interface GalleryUploadSignature {
  cloudName: string
  apiKey: string
  timestamp: number
  signature: string
  tags: string
  context: string
  uploadUrl: string
}

export function createGalleryUploadSignature(
  group: GalleryGroup,
  caption: string
): GalleryUploadSignature | null {
  const config = cloudinaryConfig()
  if (!config) return null

  const timestamp = Math.floor(Date.now() / 1000)
  const tags = `${GALLERY_TAG},${groupTag(group)}`
  const context = `caption=${sanitiseCaption(caption) || "From the farm."}`
  const signed: Record<string, string> = {
    context,
    tags,
    timestamp: String(timestamp),
  }
  const toSign = Object.keys(signed)
    .sort()
    .map((key) => `${key}=${signed[key]}`)
    .join("&")
  const signature = createHash("sha1")
    .update(`${toSign}${config.apiSecret}`)
    .digest("hex")

  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    signature,
    tags,
    context,
    uploadUrl: `${API_BASE}/${config.cloudName}/auto/upload`,
  }
}

export async function deleteGalleryMedia(
  publicId: string,
  resourceType: "image" | "video"
): Promise<boolean> {
  const config = cloudinaryConfig()
  if (!config) return false
  const url = `${API_BASE}/${config.cloudName}/resources/${resourceType}/upload`
  try {
    const res = await fetch(url, {
      method: "DELETE",
      headers: {
        Authorization: basicAuth(config),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `public_ids[]=${encodeURIComponent(publicId)}`,
      cache: "no-store",
    })
    return res.ok
  } catch {
    return false
  }
}
