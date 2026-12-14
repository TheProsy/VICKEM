import { NextResponse } from "next/server"
import { revalidatePath, revalidateTag } from "next/cache"
import { readJsonBody, requireFarmOwner } from "@/lib/api-caller"
import {
  deleteGalleryMedia,
  GALLERY_CACHE_TAG,
  isGalleryStorageConfigured,
} from "@/lib/cloudinary-server"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!isGalleryStorageConfigured()) {
    return NextResponse.json(
      { error: "Photo and video storage is not set up yet." },
      { status: 503 }
    )
  }

  const caller = await requireFarmOwner(request)
  if (!caller) {
    return NextResponse.json(
      { error: "Sign in with the farm owner account to remove media." },
      { status: 403 }
    )
  }

  const body = await readJsonBody(request)
  const publicId = typeof body.publicId === "string" ? body.publicId.trim() : ""
  const resourceType =
    body.resourceType === "image" || body.resourceType === "video"
      ? body.resourceType
      : null
  if (!publicId || publicId.length > 200 || !resourceType) {
    return NextResponse.json({ error: "That gallery item is not valid." }, { status: 400 })
  }

  const deleted = await deleteGalleryMedia(publicId, resourceType)
  if (!deleted) {
    return NextResponse.json(
      { error: "Could not remove that item. Please try again." },
      { status: 502 }
    )
  }

  revalidateTag(GALLERY_CACHE_TAG)
  revalidatePath("/gallery")
  return NextResponse.json({ ok: true })
}
