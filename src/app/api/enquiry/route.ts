import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const RATE_WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 5
const ipHits = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS)
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent)
    return true
  }
  recent.push(now)
  ipHits.set(ip, recent)
  if (ipHits.size > 500) {
    for (const [key, list] of ipHits.entries()) {
      if (list.every((ts) => now - ts >= RATE_WINDOW_MS)) ipHits.delete(key)
    }
  }
  return false
}

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for") ?? ""
  const ip = forwardedFor.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many enquiries submitted. Please wait a minute before trying again." },
      { status: 429 }
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 })
  }

  // Honeypot anti-spam trap
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, ref: "ignored" })
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : ""
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : ""
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 140) : ""
  const product = typeof body.product === "string" ? body.product.trim().slice(0, 80) : "Fresh Eggs"
  const quantity = Math.max(1, Math.min(100_000, Number(body.quantity) || 1))
  const unit = typeof body.unit === "string" ? body.unit.trim().slice(0, 32) : "crates"
  const rawPref = typeof body.preference === "string" ? body.preference : "either"
  const preference = rawPref === "delivery" || rawPref === "pickup" ? rawPref : "either"
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1500) : ""

  if (!name) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 })
  }
  if (!phone || phone.replace(/[^\d+]/g, "").length < 7) {
    return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (supabaseUrl && supabaseKey && !supabaseUrl.includes("placeholder")) {
    try {
      const client = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
      const { data, error } = await client.rpc("submit_website_enquiry", {
        p_name: name,
        p_phone: phone,
        p_email: email || null,
        p_product: product,
        p_quantity: quantity,
        p_unit: unit,
        p_preference: preference,
        p_message: message || null,
      })

      if (error) {
        return NextResponse.json(
          { error: "Unable to save your enquiry to cloud right now.", localOnly: true },
          { status: 202 }
        )
      }

      const row = Array.isArray(data) ? data[0] : data
      return NextResponse.json({
        ok: true,
        ref: row?.order_ref ?? null,
        id: row?.enquiry_id ?? null,
      })
    } catch {
      return NextResponse.json({ ok: true, localOnly: true }, { status: 202 })
    }
  }

  return NextResponse.json({ ok: true, localOnly: true })
}
