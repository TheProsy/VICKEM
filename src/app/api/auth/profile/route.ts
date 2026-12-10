import { NextResponse } from "next/server"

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

function toProfile(row: Record<string, unknown>) {
  return {
    full_name: typeof row.full_name === "string" ? row.full_name : null,
    role: typeof row.role === "string" ? row.role : null,
    is_active: typeof row.is_active === "boolean" ? row.is_active : null,
    email: typeof row.email === "string" ? row.email : null,
  }
}

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for") ?? ""
  const ip = forwardedFor.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 })
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !anonKey) {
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

  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${token}`,
  }

  try {
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, { headers, cache: "no-store" })
    if (!userRes.ok) {
      return NextResponse.json(
        { error: "Your session has expired. Sign in again." },
        { status: 401 }
      )
    }
    const user = asRecord(await readJson(userRes))
    const userId = typeof user.id === "string" ? user.id : ""
    if (!userId) {
      return NextResponse.json(
        { error: "Your session has expired. Sign in again." },
        { status: 401 }
      )
    }

    const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/my_profile`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: "{}",
      cache: "no-store",
    })
    if (rpcRes.ok) {
      const rows = asRows(await readJson(rpcRes))
      if (rows[0]) {
        return NextResponse.json({ ok: true, profile: toProfile(rows[0]) })
      }
    }

    const profileRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=full_name,role,is_active,email&id=eq.${encodeURIComponent(userId)}`,
      { headers, cache: "no-store" }
    )
    if (profileRes.ok) {
      const rows = asRows(await readJson(profileRes))
      if (rows[0]) {
        return NextResponse.json({ ok: true, profile: toProfile(rows[0]) })
      }
    }

    return NextResponse.json({ ok: true, profile: null })
  } catch {
    return NextResponse.json(
      { error: "Could not load your account details. Please try again." },
      { status: 502 }
    )
  }
}
