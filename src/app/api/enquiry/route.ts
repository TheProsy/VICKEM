import { NextResponse } from "next/server"
import { database, isSupabaseConfigured } from "@/lib/supabase"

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

function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return false
  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
    if (!siteUrl) return false
    const allowed = new URL(siteUrl).origin
    return new URL(origin).origin === allowed
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  // CSRF: require same-origin requests from the browser
  const origin = request.headers.get("origin")
  const referer = request.headers.get("referer")
  if (!isOriginAllowed(origin) && !isOriginAllowed(referer)) {
    return NextResponse.json(
      { error: "Request origin not allowed." },
      { status: 403 }
    )
  }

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

  // Turnstile verification (enforced only when secret key is configured)
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken : ""
  if (turnstileSecret) {
    if (!turnstileToken) {
      return NextResponse.json(
        { error: "Verification token missing. Please refresh and try again." },
        { status: 400 }
      )
    }
    try {
      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: `secret=${encodeURIComponent(turnstileSecret)}&response=${encodeURIComponent(turnstileToken)}`,
        }
      )
      const verifyJson = (await verifyRes.json()) as {
        success?: boolean
        "error-codes"?: string[]
      }
      if (!verifyJson.success) {
        return NextResponse.json(
          { error: "Verification failed. Please try again." },
          { status: 400 }
        )
      }
    } catch {
      return NextResponse.json(
        { error: "Unable to verify request right now." },
        { status: 502 }
      )
    }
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

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await database.rpc("submit_website_enquiry", {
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
