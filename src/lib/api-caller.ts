export type ApiCaller = {
  userId: string
  role: string | null
  active: boolean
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

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const payload = await request.json()
    return asRecord(payload)
  } catch {
    return {}
  }
}

export async function getApiCaller(request: Request): Promise<ApiCaller | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !anonKey) return null

  const authHeader = request.headers.get("authorization") ?? ""
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : ""
  if (!token) return null

  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${token}`,
  }

  try {
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers,
      cache: "no-store",
    })
    if (!userRes.ok) return null
    const user = asRecord(await readJson(userRes))
    const userId = typeof user.id === "string" ? user.id : ""
    if (!userId) return null

    let role: string | null = null
    let active = true

    const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/my_profile`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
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
        `${supabaseUrl}/rest/v1/profiles?select=role,is_active&id=eq.${encodeURIComponent(userId)}`,
        { headers, cache: "no-store" }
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

export async function requireFarmOwner(request: Request): Promise<ApiCaller | null> {
  const caller = await getApiCaller(request)
  if (!caller || !caller.active || caller.role !== "owner") return null
  return caller
}
