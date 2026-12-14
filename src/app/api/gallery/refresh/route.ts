import { NextResponse } from "next/server"
import { revalidatePath, revalidateTag } from "next/cache"
import { requireFarmOwner } from "@/lib/api-caller"
import { GALLERY_CACHE_TAG } from "@/lib/cloudinary-server"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const caller = await requireFarmOwner(request)
  if (!caller) {
    return NextResponse.json(
      { error: "Sign in with the farm owner account to refresh the gallery." },
      { status: 403 }
    )
  }

  revalidateTag(GALLERY_CACHE_TAG)
  revalidatePath("/gallery")
  return NextResponse.json({ ok: true })
}
