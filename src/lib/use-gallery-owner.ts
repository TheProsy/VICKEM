"use client"

import { useCallback, useEffect, useState } from "react"
import { database, isSupabaseConfigured } from "./supabase"

type OwnerInfo = { name: string }

export function useGalleryOwner() {
  const [owner, setOwner] = useState<OwnerInfo | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false

    const check = async () => {
      try {
        const { data } = await database.auth.getSession()
        if (!data.session?.user) return
        const { data: rows } = await database.rpc("my_profile")
        const row = Array.isArray(rows)
          ? (rows[0] as Record<string, unknown> | undefined)
          : undefined
        if (!row || row.role !== "owner" || row.is_active === false) return
        if (cancelled) return
        setOwner({
          name: typeof row.full_name === "string" && row.full_name ? row.full_name : "Owner",
        })
      } catch {
        /* not signed in */
      }
    }

    void check()
    return () => {
      cancelled = true
    }
  }, [])

  const getToken = useCallback(async () => {
    if (!isSupabaseConfigured) return null
    try {
      const { data } = await database.auth.getSession()
      return data.session?.access_token ?? null
    } catch {
      return null
    }
  }, [])

  return { isOwner: owner !== null, ownerName: owner?.name ?? "", getToken }
}
