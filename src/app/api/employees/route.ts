import { NextResponse } from "next/server"
import type { Role } from "@/lib/types"

const VALID_ROLES: Role[] = ["owner", "manager", "attendant", "storekeeper", "sales"]

type PublicConfig = { url: string; anonKey: string }

type Caller = { userId: string; role: string | null; active: boolean }

function getConfig(): PublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) return null
  return { url, anonKey }
}

function getToken(request: Request): string {
  const authHeader = request.headers.get("authorization") ?? ""
  return authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : ""
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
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

function authedHeaders(config: PublicConfig, token: string): Record<string, string> {
  return {
    apikey: config.anonKey,
    Authorization: `Bearer ${token}`,
  }
}

async function getCaller(config: PublicConfig, token: string): Promise<Caller | null> {
  try {
    const userRes = await fetch(`${config.url}/auth/v1/user`, {
      headers: authedHeaders(config, token),
      cache: "no-store",
    })
    if (!userRes.ok) return null
    const user = asRecord(await readJson(userRes))
    const userId = typeof user.id === "string" ? user.id : ""
    if (!userId) return null

    let role: string | null = null
    let active = true

    const rpcRes = await fetch(`${config.url}/rest/v1/rpc/my_profile`, {
      method: "POST",
      headers: { ...authedHeaders(config, token), "Content-Type": "application/json" },
      body: "{}",
      cache: "no-store",
    })
    if (rpcRes.ok) {
      const rows = asRows(await readJson(rpcRes))
      if (rows[0]) {
        role = typeof rows[0].role === "string" ? rows[0].role : null
        active = rows[0].is_active !== false
      }
    }

    if (role === null) {
      const profileRes = await fetch(
        `${config.url}/rest/v1/profiles?select=role,is_active&id=eq.${encodeURIComponent(userId)}`,
        { headers: authedHeaders(config, token), cache: "no-store" }
      )
      if (profileRes.ok) {
        const rows = asRows(await readJson(profileRes))
        if (rows[0]) {
          role = typeof rows[0].role === "string" ? rows[0].role : null
          active = rows[0].is_active !== false
        }
      }
    }

    return { userId, role, active }
  } catch {
    return null
  }
}

function forbidden(action: "view" | "create" | "change", caller: Caller) {
  const who = caller.role ? ` This account is signed in as "${caller.role}".` : " This account has no staff profile yet."
  return NextResponse.json(
    { error: `Only the farm owner can ${action} staff logins.${who}` },
    { status: 403 }
  )
}

function mapAccount(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    role: row.role as Role,
    isActive: row.is_active !== false,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  }
}

async function patchProfile(
  config: PublicConfig,
  token: string,
  profileId: string,
  patch: Record<string, unknown>
): Promise<{ row: Record<string, unknown> | null; status: number }> {
  const res = await fetch(
    `${config.url}/rest/v1/profiles?id=eq.${encodeURIComponent(profileId)}`,
    {
      method: "PATCH",
      headers: {
        ...authedHeaders(config, token),
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(patch),
      cache: "no-store",
    }
  )
  const rows = asRows(await readJson(res))
  return { row: rows[0] ?? null, status: res.status }
}

export async function GET(request: Request) {
  const config = getConfig()
  if (!config) {
    return NextResponse.json(
      { error: "Staff logins are not available right now. Please try again later." },
      { status: 503 }
    )
  }

  const token = getToken(request)
  if (!token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const caller = await getCaller(config, token)
  if (!caller) {
    return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 })
  }
  if (!caller.active || caller.role !== "owner") {
    return forbidden("view", caller)
  }

  const res = await fetch(
    `${config.url}/rest/v1/profiles?select=id,full_name,email,phone,role,is_active,created_at&order=created_at.asc`,
    { headers: authedHeaders(config, token), cache: "no-store" }
  )

  if (!res.ok) {
    return NextResponse.json(
      { error: "Could not load staff accounts. Please try again." },
      { status: 500 }
    )
  }

  const rows = asRows(await readJson(res))
  return NextResponse.json({ ok: true, accounts: rows.map(mapAccount) })
}

export async function PATCH(request: Request) {
  const config = getConfig()
  if (!config) {
    return NextResponse.json(
      { error: "Staff logins are not available right now. Please try again later." },
      { status: 503 }
    )
  }

  const token = getToken(request)
  if (!token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const caller = await getCaller(config, token)
  if (!caller) {
    return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 })
  }
  if (!caller.active || caller.role !== "owner") {
    return forbidden("change", caller)
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 })
  }

  const profileId = typeof body.profileId === "string" ? body.profileId.trim() : ""
  const role = typeof body.role === "string" ? (body.role as Role) : undefined
  const isActive = typeof body.isActive === "boolean" ? body.isActive : undefined

  if (!profileId) {
    return NextResponse.json({ error: "Missing staff account." }, { status: 400 })
  }
  if (role === undefined && isActive === undefined) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 })
  }
  if (role !== undefined && !VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: "Choose a valid role." }, { status: 400 })
  }
  if (profileId === caller.userId && role !== undefined && role !== "owner") {
    return NextResponse.json(
      { error: "You cannot remove your own owner access." },
      { status: 403 }
    )
  }
  if (profileId === caller.userId && isActive === false) {
    return NextResponse.json(
      { error: "You cannot disable your own account." },
      { status: 403 }
    )
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (role !== undefined) patch.role = role
  if (isActive !== undefined) patch.is_active = isActive

  const { row } = await patchProfile(config, token, profileId, patch)
  if (!row) {
    return NextResponse.json({ error: "Staff account not found." }, { status: 404 })
  }

  return NextResponse.json({ ok: true, account: mapAccount(row) })
}

function signupErrorMessage(message: string): string {
  if (/already|registered|exists/i.test(message)) {
    return "That email already has an account. Use a different email or reset that user's password."
  }
  if (/rate limit|too many/i.test(message)) {
    return "Too many attempts. Please wait a minute and try again."
  }
  if (/password/i.test(message)) {
    return "Password must be at least 8 characters."
  }
  if (/signups?.*(disabled|not allowed)|email provider.*disabled/i.test(message)) {
    return "Staff logins are not available right now. Please try again later."
  }
  return "Could not create the login. Check the details and try again."
}

export async function POST(request: Request) {
  const config = getConfig()
  if (!config) {
    return NextResponse.json(
      { error: "Staff logins are not available right now. Please try again later." },
      { status: 503 }
    )
  }

  const token = getToken(request)
  if (!token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const caller = await getCaller(config, token)
  if (!caller) {
    return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 })
  }
  if (!caller.active || caller.role !== "owner") {
    return forbidden("create", caller)
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 })
  }

  const fullName = typeof body.fullName === "string" ? body.fullName.trim().slice(0, 120) : ""
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 160) : ""
  const password = typeof body.password === "string" ? body.password : ""
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : ""
  const role = typeof body.role === "string" ? (body.role as Role) : "attendant"

  if (!fullName) {
    return NextResponse.json({ error: "Enter the employee's full name." }, { status: 400 })
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    )
  }
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: "Choose a valid role." }, { status: 400 })
  }

  const signupRes = await fetch(`${config.url}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      data: { full_name: fullName },
    }),
    cache: "no-store",
  })

  const payload = asRecord(await readJson(signupRes))
  const createdUser = asRecord(payload.user ?? payload)
  const createdId = typeof createdUser.id === "string" ? createdUser.id : ""
  const identities = Array.isArray(createdUser.identities) ? createdUser.identities : null

  if (!signupRes.ok || !createdId) {
    const message =
      (typeof payload.msg === "string" && payload.msg) ||
      (typeof payload.message === "string" && payload.message) ||
      (typeof payload.error_description === "string" && payload.error_description) ||
      (typeof payload.error === "string" && payload.error) ||
      ""
    return NextResponse.json(
      { error: signupErrorMessage(message) },
      { status: 400 }
    )
  }

  if (identities && identities.length === 0) {
    return NextResponse.json({ error: signupErrorMessage("already registered") }, { status: 400 })
  }

  const { row } = await patchProfile(config, token, createdId, {
    full_name: fullName,
    email,
    phone: phone || null,
    role,
    is_active: true,
    updated_at: new Date().toISOString(),
  })

  if (!row) {
    return NextResponse.json(
      {
        error:
          "The login was created, but the role could not be saved. Refresh the page and set the role in the staff list.",
      },
      { status: 502 }
    )
  }

  return NextResponse.json({ ok: true, account: mapAccount(row) }, { status: 201 })
}
