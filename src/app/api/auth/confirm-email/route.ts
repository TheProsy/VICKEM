import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const RATE_WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 10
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

function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return true
  try {
    const candidates = new Set<string>([new URL(request.url).origin])
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
    if (siteUrl) candidates.add(new URL(siteUrl).origin)
    return candidates.has(new URL(origin).origin)
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (!originAllowed(request)) {
    return NextResponse.json({ error: "Request origin not allowed." }, { status: 403 })
  }

  const forwardedFor = request.headers.get("x-forwarded-for") ?? ""
  const ip = forwardedFor.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: "Account activation is not available right now." },
      { status: 503 }
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 })
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 160) : ""
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  try {
    let match: { id: string; email_confirmed_at?: string | null } | null = null
    for (let page = 1; page <= 10 && !match; page += 1) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
      if (error) throw error
      const users = data?.users ?? []
      const found = users.find((user) => (user.email ?? "").toLowerCase() === email)
      if (found) {
        match = { id: found.id, email_confirmed_at: found.email_confirmed_at }
      }
      if (users.length < 1000) break
    }

    if (!match) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 })
    }

    if (!match.email_confirmed_at) {
      const { error } = await admin.auth.admin.updateUserById(match.id, {
        email_confirm: true,
      })
      if (error) throw error
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json(
      { error: "Account activation failed. Please try again." },
      { status: 502 }
    )
  }
}
