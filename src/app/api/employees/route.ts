import { NextResponse } from "next/server"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import type { Role } from "@/lib/types"

const VALID_ROLES: Role[] = ["owner", "manager", "attendant", "storekeeper", "sales"]

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function getAdmin(): { admin: SupabaseClient; error?: NextResponse } {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) {
    return {
      admin: null as unknown as SupabaseClient,
      error: NextResponse.json(
        {
          error:
            "Staff logins are not enabled on this deployment yet. Please contact your technical support.",
        },
        { status: 500 }
      ),
    }
  }
  return {
    admin: createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    }),
  }
}

function getToken(request: Request): string {
  const authHeader = request.headers.get("authorization") ?? ""
  return authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : ""
}

type Caller = { userId: string; role: string | null; active: boolean }

async function getCaller(admin: SupabaseClient, token: string): Promise<Caller | null> {
  try {
    const { data: userData, error: authError } = await admin.auth.getUser(token)
    if (authError || !userData.user) return null
    const { data: profile } = await admin
      .from("profiles")
      .select("role, is_active")
      .eq("id", userData.user.id)
      .maybeSingle()
    return {
      userId: userData.user.id,
      role: (profile?.role as string | null) ?? null,
      active: profile?.is_active !== false,
    }
  } catch {
    return null
  }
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

export async function GET(request: Request) {
  const { admin, error } = getAdmin()
  if (error) return error

  const token = getToken(request)
  if (!token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const caller = await getCaller(admin, token)
  if (!caller) {
    return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 })
  }
  if (!caller.active || caller.role !== "owner") {
    return NextResponse.json(
      { error: "Only the farm owner can view staff logins." },
      { status: 403 }
    )
  }

  const { data, error: listError } = await admin
    .from("profiles")
    .select("id, full_name, email, phone, role, is_active, created_at")
    .order("created_at", { ascending: true })

  if (listError) {
    return NextResponse.json(
      { error: "Could not load staff accounts. Please try again." },
      { status: 500 }
    )
  }

  return NextResponse.json({
    ok: true,
    accounts: (data ?? []).map((row) => mapAccount(row)),
  })
}

export async function PATCH(request: Request) {
  const { admin, error } = getAdmin()
  if (error) return error

  const token = getToken(request)
  if (!token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const caller = await getCaller(admin, token)
  if (!caller) {
    return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 })
  }
  if (!caller.active || caller.role !== "owner") {
    return NextResponse.json(
      { error: "Only the farm owner can change staff access." },
      { status: 403 }
    )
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

  const { data, error: updateError } = await admin
    .from("profiles")
    .update(patch)
    .eq("id", profileId)
    .select("id, full_name, email, phone, role, is_active, created_at")
    .maybeSingle()

  if (updateError) {
    return NextResponse.json(
      { error: "Could not update the staff account. Please try again." },
      { status: 500 }
    )
  }
  if (!data) {
    return NextResponse.json({ error: "Staff account not found." }, { status: 404 })
  }

  return NextResponse.json({ ok: true, account: mapAccount(data) })
}

export async function POST(request: Request) {
  const { admin, error } = getAdmin()
  if (error) return error

  const token = getToken(request)
  if (!token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 })
  }

  const caller = await getCaller(admin, token)
  if (!caller) {
    return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 })
  }
  if (!caller.active || caller.role !== "owner") {
    return NextResponse.json(
      { error: "Only the farm owner can create staff logins." },
      { status: 403 }
    )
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

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  })

  if (createError || !created.user) {
    const message = createError?.message ?? "Could not create the staff account."
    const friendly = /already|registered|exists/i.test(message)
      ? "That email already has an account. Use a different email or reset that user's password."
      : message
    return NextResponse.json({ error: friendly }, { status: 400 })
  }

  const newUser = created.user
  const createdAt = newUser.created_at ?? new Date().toISOString()

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: newUser.id,
      full_name: fullName,
      email,
      phone: phone || null,
      role,
      is_active: true,
    },
    { onConflict: "id" }
  )

  if (profileError) {
    await admin.auth.admin.deleteUser(newUser.id).catch(() => undefined)
    return NextResponse.json(
      { error: "Could not save the staff profile. Please try again." },
      { status: 500 }
    )
  }

  return NextResponse.json(
    {
      ok: true,
      account: {
        id: newUser.id,
        fullName,
        email,
        phone,
        role,
        isActive: true,
        createdAt,
      },
    },
    { status: 201 }
  )
}
