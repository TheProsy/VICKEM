import { NextResponse } from "next/server"
import { readJsonBody, requireFarmOwner } from "@/lib/api-caller"
import {
  createGalleryUploadSignature,
  isGalleryStorageConfigured,
} from "@/lib/cloudinary-server"
import { normaliseGalleryGroup, sanitiseCaption } from "@/lib/gallery"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!isGalleryStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Photo and video storage is not set up yet. Ask the site administrator to finish the gallery setup.",
      },
      { status: 503 }
    )
  }

  const caller = await requireFarmOwner(request)
  if (!caller) {
    return NextResponse.json(
      { error: "Sign in with the farm owner account to add photos and videos." },
      { status: 403 }
    )
  }

  const body = await readJsonBody(request)
  const group = normaliseGalleryGroup(body.group)
  if (!group) {
    return NextResponse.json({ error: "Choose a gallery section first." }, { status: 400 })
  }

  const signature = createGalleryUploadSignature(group, sanitiseCaption(body.caption))
  if (!signature) {
    return NextResponse.json(
      { error: "Photo and video storage is not available right now." },
      { status: 503 }
    )
  }

  return NextResponse.json({ ok: true, ...signature })
}
