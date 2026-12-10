import { NextResponse } from "next/server"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const RATE_WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 30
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

async function hasRealOwner(admin: SupabaseClient): Promise<boolean> {
  const { data } = await admin
    .from("profiles")
    .select("id")
    .eq("role", "owner")
    .eq("is_active", true)
    .limit(20)

  for (const row of data ?? []) {
    const { data: found } = await admin.auth.admin.getUserById(String(row.id))
    if (found?.user) return true
  }
  return false
}

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for") ?? ""
  const ip = forwardedFor.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: "Account details are not available right now." },
      { status: 503 }
    )
  }

  const authHeader = request.headers.get("authorization") ?? ""
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : ""
  if (!token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  try {
    const { data: userData, error: authError } = await admin.auth.getUser(token)
    if (authError || !userData.user) {
      return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 })
    }
    const user = userData.user

    const { data: existing, error: readError } = await admin
      .from("profiles")
      .select("full_name, role, is_active, email")
      .eq("id", user.id)
      .maybeSingle()

    if (readError) {
      return NextResponse.json(
        { error: "Could not load your account details." },
        { status: 500 }
      )
    }

    if (existing) {
      const noOwner = await hasRealOwner(admin)
      if (!noOwner && existing.role !== "owner" && existing.is_active !== false) {
        const { data: promoted } = await admin
          .from("profiles")
          .update({ role: "owner", updated_at: new Date().toISOString() })
          .eq("id", user.id)
          .select("full_name, role, is_active, email")
          .maybeSingle()
        if (promoted) {
          return NextResponse.json({ ok: true, profile: promoted })
        }
      }
      return NextResponse.json({ ok: true, profile: existing })
    }

    const noOwner = await hasRealOwner(admin)
    const role = noOwner ? "attendant" : "owner"
    const { data: created, error: insertError } = await admin
      .from("profiles")
      .insert({
        id: user.id,
        full_name:
          (user.user_metadata?.full_name as string | undefined) ||
          user.email?.split("@")[0] ||
          "Staff member",
        email: user.email,
        role,
        is_active: true,
      })
      .select("full_name, role, is_active, email")
      .maybeSingle()

    if (insertError || !created) {
      return NextResponse.json(
        { error: "Could not prepare your account. Please try again." },
        { status: 500 }
      )
    }

    return NextResponse.json({ ok: true, profile: created })
  } catch {
    return NextResponse.json(
      { error: "Could not load your account details. Please try again." },
      { status: 502 }
    )
  }
}
