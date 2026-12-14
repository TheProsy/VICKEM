import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { requireFarmOwner } from "@/lib/api-caller"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const caller = await requireFarmOwner(request)
  if (!caller) {
    return NextResponse.json(
      { error: "Sign in with the farm owner account to refresh the gallery." },
      { status: 403 }
    )
  }

  revalidatePath("/gallery")
  return NextResponse.json({ ok: true })
}
