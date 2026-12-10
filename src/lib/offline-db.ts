import type { FarmState, SyncItem } from "./types"

const DB_NAME = "vicfarm-offline-db"
const DB_VERSION = 2
const STORE_NAME = "sync_queue"
const STATE_STORE = "workspace_state"
const STATE_KEY = "primary"
const DEVICE_KEY = "vicfarm-device-id"

let memoryFallback: SyncItem[] = []
let stateMemoryFallback: FarmState | null = null

export function getDeviceId(): string {
  if (typeof window === "undefined") return "server-device"
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY)
    if (existing) return existing
    const created =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? `dev-${crypto.randomUUID().slice(0, 8)}`
        : `dev-${Date.now().toString(36)}`
    window.localStorage.setItem(DEVICE_KEY, created)
    return created
  } catch {
    return "browser-device"
  }
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null)
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" })
        }
        if (!db.objectStoreNames.contains(STATE_STORE)) {
          db.createObjectStore(STATE_STORE, { keyPath: "key" })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function readWorkspaceState(): Promise<FarmState | null> {
  const db = await openDb()
  if (!db) return stateMemoryFallback
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STATE_STORE, "readonly")
      const req = tx.objectStore(STATE_STORE).get(STATE_KEY)
      req.onsuccess = () => {
        const record = req.result as { key: string; state?: FarmState } | undefined
        resolve(record?.state ?? stateMemoryFallback)
      }
      req.onerror = () => resolve(stateMemoryFallback)
    } catch {
      resolve(stateMemoryFallback)
    }
  })
}

export async function writeWorkspaceState(state: FarmState): Promise<void> {
  stateMemoryFallback = state
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STATE_STORE, "readwrite")
      tx.objectStore(STATE_STORE).put({
        key: STATE_KEY,
        updatedAt: new Date().toISOString(),
        state,
      })
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function readOfflineQueue(): Promise<SyncItem[]> {
  const db = await openDb()
  if (!db) return memoryFallback
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly")
      const store = tx.objectStore(STORE_NAME)
      const req = store.getAll()
      req.onsuccess = () => {
        const rows = (req.result as SyncItem[]) ?? []
        rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        resolve(rows)
      }
      req.onerror = () => resolve(memoryFallback)
    } catch {
      resolve(memoryFallback)
    }
  })
}

/**
 * Reads the workspace state and the offline queue in a single IndexedDB
 * connection/transaction so app start-up only pays the open cost once.
 */
export async function readBootData(): Promise<{
  queue: SyncItem[]
  state: FarmState | null
}> {
  const fallback = { queue: memoryFallback, state: stateMemoryFallback }
  const db = await openDb()
  if (!db) return fallback
  return new Promise((resolve) => {
    try {
      const tx = db.transaction([STORE_NAME, STATE_STORE], "readonly")
      let rows: SyncItem[] = memoryFallback
      let state: FarmState | null = stateMemoryFallback

      const queueReq = tx.objectStore(STORE_NAME).getAll()
      queueReq.onsuccess = () => {
        const result = (queueReq.result as SyncItem[]) ?? []
        result.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        rows = result
      }

      const stateReq = tx.objectStore(STATE_STORE).get(STATE_KEY)
      stateReq.onsuccess = () => {
        const record = stateReq.result as { key: string; state?: FarmState } | undefined
        state = record?.state ?? stateMemoryFallback
      }

      tx.oncomplete = () => resolve({ queue: rows, state })
      tx.onerror = () => resolve(fallback)
      tx.onabort = () => resolve(fallback)
    } catch {
      resolve(fallback)
    }
  })
}

export async function writeOfflineQueue(items: SyncItem[]): Promise<void> {
  memoryFallback = items
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite")
      const store = tx.objectStore(STORE_NAME)
      const clearReq = store.clear()
      clearReq.onsuccess = () => {
        items.forEach((item) => {
          store.put(item)
        })
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

export async function upsertOfflineItem(item: SyncItem): Promise<void> {
  memoryFallback = [item, ...memoryFallback.filter((entry) => entry.id !== item.id)]
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite")
      tx.objectStore(STORE_NAME).put(item)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}
