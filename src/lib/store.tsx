"use client"

import * as React from "react"
import { initialState } from "./seed"
import type {
  ActivityLog,
  Batch,
  Customer,
  DailyTask,
  EggRecord,
  EggUnit,
  Employee,
  Expense,
  ExpenseCategory,
  FeedIssue,
  FeedPurchase,
  FarmState,
  FeedProduct,
  FlockMovement,
  HealthKind,
  HealthRecord,
  House,
  InventoryCategory,
  InventoryItem,
  NewBatchInput,
  NewEggProductionInput,
  NewSaleInput,
  Order,
  OrderStatus,
  Payment,
  PaymentMethod,
  PoultryType,
  Role,
  Sale,
  SaleItem,
  Session,
  Settings,
  StaffAccount,
  Supplier,
  SupplierPayment,
  SyncItem,
  Vaccination,
} from "./types"
import {
  batchLive,
  eggGood,
  eggStock,
  feedStockKg,
  houseLiveBirds,
  inventoryStock,
  purchaseBalance,
  saleBalance,
} from "./selectors"
import { naira, todayISO } from "./format"
import {
  getDeviceId,
  readBootData,
  writeOfflineQueue,
  writeWorkspaceState,
} from "./offline-db"
import { database, isSupabaseConfigured } from "./supabase"
import { migrateLegacyContactDetails, mergeWorkspaceStates } from "./workspace-merge"

const STORAGE_KEY = "vickem-state-v4"
const SESSION_KEY = "vickem-session-v2"

const uid = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

const now = (): string => new Date().toISOString()
const round2 = (value: number): number => Math.round(value * 100) / 100

type ProfileLite = {
  full_name?: string | null
  role?: string | null
  is_active?: boolean | null
  email?: string | null
}

async function fetchSecureProfile(accessToken: string | undefined): Promise<ProfileLite | null> {
  if (accessToken) {
    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      })
      if (res.ok) {
        const payload = (await res.json()) as { profile?: ProfileLite }
        if (payload.profile) return payload.profile
      }
    } catch {
      /* fall through to the database fallback */
    }
  }
  try {
    const { data, error } = await database.rpc("my_profile")
    if (!error && Array.isArray(data) && data.length > 0) {
      const row = data[0] as ProfileLite
      return {
        full_name: row.full_name ?? null,
        role: row.role ?? null,
        is_active: row.is_active ?? null,
        email: row.email ?? null,
      }
    }
  } catch {
    /* fall through to the direct table read */
  }
  return null
}

function mapCloudOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    ref: String(row.order_ref),
    name: String(row.customer_name),
    phone: String(row.customer_phone),
    email: row.customer_email ? String(row.customer_email) : "",
    product:
      typeof row.internal_notes === "string" && row.internal_notes.startsWith("Product: ")
        ? row.internal_notes.replace("Product: ", "")
        : "Fresh Eggs",
    quantity: Number(row.quantity) || 1,
    unit: String(row.unit || "units"),
    preference:
      row.collection_preference === "delivery" || row.collection_preference === "pickup"
        ? row.collection_preference
        : "either",
    message: row.message ? String(row.message) : "",
    status: (row.status as OrderStatus) ?? "new",
    createdAt: String(row.created_at ?? now()),
  }
}

export interface FeedPurchaseInput {
  date: string
  productId: string
  bags: number
  costPerBag: number
  supplierId?: string
  paid: boolean
  amountPaid?: number
  notes: string
}

export interface SupplierPaymentInput {
  purchaseId: string
  amount: number
  method: PaymentMethod
  reference: string
}

export interface TransferBirdsInput {
  fromBatchId: string
  toHouseId: string
  toBatchId?: string
  qty: number
  reason: string
}

export interface FeedIssueInput {
  date: string
  productId: string
  qtyKg: number
  batchId?: string
  houseId?: string
  reason: string
}

export interface PaymentInput {
  saleId: string
  amount: number
  method: PaymentMethod
  status?: "confirmed" | "pending"
  reference: string
}

export interface ExpenseInput {
  date: string
  category: ExpenseCategory
  description: string
  amount: number
  method: PaymentMethod
  payee: string
  batchId?: string
  notes: string
}

export interface HealthInput {
  date: string
  batchId: string
  kind: HealthKind
  title: string
  description: string
  medication: string
  dosage: string
  cost: number
  vet: string
}

export interface VaccinationInput {
  batchId: string
  vaccine: string
  scheduledDate: string
  notes: string
}

export interface InventoryItemInput {
  name: string
  category: InventoryCategory
  unit: string
  openingQty: number
  minQty: number
  location: string
}

export interface EnquiryInput {
  name: string
  phone: string
  email: string
  product: string
  quantity: number
  unit: string
  preference: "delivery" | "pickup" | "either"
  message: string
}

export type CloudStatus = "connected" | "schema_pending" | "offline" | "demo"

export interface FarmActions {
  login: (name: string, role: Role) => void
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ needsConfirmation: boolean; role?: Role }>
  resetPassword: (email: string) => Promise<void>
  changePassword: (password: string) => Promise<void>
  logout: () => void
  addBatch: (input: NewBatchInput) => Batch
  transferBirds: (input: TransferBirdsInput) => void
  adjustBatchQty: (batchId: string, delta: number, reason: string) => void
  recordMortality: (input: {
    date: string
    batchId: string
    qty: number
    reason: string
    observations: string
  }) => void
  recordEggProduction: (input: NewEggProductionInput) => EggRecord
  adjustEggStock: (delta: number, reason: string) => void
  purchaseFeed: (input: FeedPurchaseInput) => void
  issueFeed: (input: FeedIssueInput) => void
  updateFeedProduct: (productId: string, patch: Partial<FeedProduct>) => void
  addHealthRecord: (input: HealthInput) => void
  addVaccination: (input: VaccinationInput) => void
  completeVaccination: (id: string, administeredDate: string) => void
  addInventoryItem: (input: InventoryItemInput) => InventoryItem
  updateInventoryItem: (itemId: string, patch: Partial<InventoryItemInput>) => void
  adjustInventory: (itemId: string, delta: number, reason: string) => void
  addCustomer: (input: Omit<Customer, "id">) => Customer
  addSupplier: (input: Omit<Supplier, "id">) => Supplier
  recordSupplierPayment: (input: SupplierPaymentInput) => void
  addEmployee: (input: Omit<Employee, "id">) => Employee
  updateEmployee: (id: string, patch: Partial<Employee>) => void
  listStaffAccounts: () => Promise<StaffAccount[]>
  createStaffAccount: (input: {
    fullName: string
    email: string
    password: string
    role: Role
    phone?: string
  }) => Promise<StaffAccount>
  updateStaffRole: (profileId: string, role: Role) => Promise<void>
  setStaffAccountActive: (profileId: string, active: boolean) => Promise<void>
  recordSale: (input: NewSaleInput) => Sale
  recordPayment: (input: PaymentInput) => void
  confirmPayment: (paymentId: string) => void
  confirmSaleInitialPayment: (saleId: string) => void
  voidSale: (saleId: string, reason: string) => void
  addExpense: (input: ExpenseInput) => Expense
  addEnquiry: (input: EnquiryInput, options?: { skipRemote?: boolean }) => Order
  setOrderStatus: (id: string, status: OrderStatus) => void
  assignOrder: (id: string, assignee: string) => void
  addOrderNote: (id: string, note: string) => void
  markOrderConverted: (id: string, saleId: string) => void
  toggleTask: (id: string) => void
  addTask: (title: string, description: string) => void
  submitDailyReport: (notes?: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  addHouse: (
    name: string,
    capacity: number,
    useType?: string,
    locationDescription?: string,
    notes?: string
  ) => House
  updateHouse: (id: string, patch: Partial<House>) => void
  toggleHouseActive: (id: string) => void
  addEggUnit: (input: Omit<EggUnit, "id" | "active">) => EggUnit
  updateEggUnit: (unitId: string, patch: Partial<Omit<EggUnit, "id">>) => void
  syncNow: () => void
  retrySyncItem: (id: string) => void
  resolveSyncConflict: (id: string, resolution: "apply" | "discard", note?: string) => void
  clearSyncedItems: () => void
  setSimulatedOffline: (offline: boolean) => void
  resetDemo: () => void
}

export interface FarmContextValue {
  state: FarmState
  session: Session | null
  ready: boolean
  online: boolean
  simulatedOffline: boolean
  syncing: boolean
  cloudStatus: CloudStatus
  supabaseConfigured: boolean
  actions: FarmActions
}

const FarmContext = React.createContext<FarmContextValue | null>(null)

function loadStoredState(): FarmState {
  if (typeof window === "undefined") return initialState
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw) as Partial<FarmState>
    if (!parsed || !parsed.settings || !Array.isArray(parsed.batches)) {
      return initialState
    }
    return {
      ...initialState,
      ...parsed,
      settings: { ...initialState.settings, ...parsed.settings },
      flockMovements: Array.isArray(parsed.flockMovements)
        ? parsed.flockMovements
        : initialState.flockMovements,
      supplierPayments: Array.isArray(parsed.supplierPayments)
        ? parsed.supplierPayments
        : [],
      dailyReports: Array.isArray(parsed.dailyReports) ? parsed.dailyReports : [],
      syncQueue: Array.isArray(parsed.syncQueue) ? parsed.syncQueue : [],
    }
  } catch {
    return initialState
  }
}

const OFFLINE_CAPABLE_MODULES = new Set([
  "Egg Production",
  "Mortality",
  "Feed",
  "Health",
  "Daily Report",
])

export function FarmProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<FarmState>(initialState)
  const [session, setSession] = React.useState<Session | null>(null)
  const [ready, setReady] = React.useState(false)
  const [browserOnline, setBrowserOnline] = React.useState(true)
  const [simulatedOffline, setSimulatedOffline] = React.useState(false)
  const [syncing, setSyncing] = React.useState(false)
  const [cloudStatus, setCloudStatus] = React.useState<CloudStatus>(
    isSupabaseConfigured ? "connected" : "demo"
  )
  const [hydratedTick, setHydratedTick] = React.useState(0)

  const online = browserOnline && !simulatedOffline

  const stateRef = React.useRef(state)
  const sessionRef = React.useRef(session)
  const onlineRef = React.useRef(online)
  const cloudHydratedRef = React.useRef(false)
  const cloudUpdatedAtRef = React.useRef<string | null>(null)
  const lastChangeAtRef = React.useRef(0)
  const lastPushedJsonRef = React.useRef<string | null>(null)
  const syncInFlightRef = React.useRef(false)
  const syncPendingRef = React.useRef(false)
  onlineRef.current = online

  const pushToCloud = React.useCallback(async (userId: string, force = false) => {
    if (syncInFlightRef.current) {
      syncPendingRef.current = true
      return
    }
    const snapshot = JSON.stringify(stateRef.current)
    if (!force && lastPushedJsonRef.current === snapshot) return
    syncInFlightRef.current = true
    try {
      const nextStamp = now()
      const { error } = await database.from("farm_workspace_state").upsert({
        id: 1,
        state: stateRef.current,
        updated_at: nextStamp,
        updated_by: userId,
      })
      if (!error) {
        cloudUpdatedAtRef.current = nextStamp
        lastPushedJsonRef.current = snapshot
      } else {
        console.warn("VICKEM cloud save failed:", error.message)
      }
    } catch (error) {
      console.warn("VICKEM cloud save failed:", error)
    } finally {
      syncInFlightRef.current = false
      if (syncPendingRef.current) {
        syncPendingRef.current = false
        window.setTimeout(() => {
          const pendingUser = sessionRef.current?.userId
          if (pendingUser) pushToCloud(pendingUser).catch(() => undefined)
        }, 300)
      }
    }
  }, [])

  const hydrateFromSupabase = React.useCallback(async (userId: string) => {
    if (!isSupabaseConfigured) return
    try {
      const [wsResult, ordersResult] = await Promise.all([
        database
          .from("farm_workspace_state")
          .select("state, updated_at")
          .eq("id", 1)
          .maybeSingle(),
        database
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
      ])

      const { data: ws, error: wsErr } = wsResult

      if (wsErr) {
        if (wsErr.code === "42P01" || wsErr.message?.includes("does not exist")) {
          setCloudStatus("schema_pending")
        }
        console.warn("VICKEM cloud load failed:", wsErr.message)
        return
      }

      setCloudStatus("connected")
      cloudHydratedRef.current = true

      if (!ws?.state || typeof ws.state !== "object") {
        // No shared copy exists yet: publish this device's records.
        const stamp = now()
        const { error } = await database.from("farm_workspace_state").upsert({
          id: 1,
          state: stateRef.current,
          updated_at: stamp,
          updated_by: userId,
        })
        if (!error) {
          cloudUpdatedAtRef.current = stamp
          lastPushedJsonRef.current = JSON.stringify(stateRef.current)
        } else {
          console.warn("VICKEM cloud save failed:", error.message)
        }
        setHydratedTick((tick) => tick + 1)
        return
      }

      const rawCloud = ws.state as Partial<FarmState>
      const cloudState: FarmState = {
        ...initialState,
        ...rawCloud,
        settings: { ...initialState.settings, ...(rawCloud.settings ?? {}) },
      }

      // Merge any website enquiries submitted directly into `orders`.
      const cloudOrders = ordersResult.data
      if (Array.isArray(cloudOrders) && cloudOrders.length > 0) {
        cloudState.orders = [
          ...cloudOrders.map((row) => mapCloudOrder(row)),
          ...cloudState.orders,
        ]
      }

      const merged = mergeWorkspaceStates(stateRef.current, cloudState, "cloud")
      const currentJson = JSON.stringify(stateRef.current)
      const mergedJson = JSON.stringify(merged)
      const cloudJson = JSON.stringify(cloudState)
      if (ws.updated_at) cloudUpdatedAtRef.current = String(ws.updated_at)
      if (mergedJson !== currentJson) {
        stateRef.current = merged
        setState(merged)
      }
      if (mergedJson === cloudJson) {
        // The device simply adopted the shared copy; no upload needed yet.
        lastPushedJsonRef.current = mergedJson
      } else {
        // This device holds records the shared copy is missing: publish them.
        void pushToCloud(userId, true).catch(() => undefined)
      }
      setHydratedTick((tick) => tick + 1)
    } catch (error) {
      console.warn("VICKEM cloud load failed:", error)
    }
  }, [pushToCloud])

  React.useEffect(() => {
    let active = true
    const stored = migrateLegacyContactDetails(loadStoredState())
    let hadLegacyState = false
    try {
      const legacyKeys = [
        "vicfarm-state",
        "vicfarm-state-v2",
        "vickem-state-v1",
        "vickem-state-v2",
        "vickem-state-v3",
      ]
      for (const key of legacyKeys) {
        if (window.localStorage.getItem(key)) hadLegacyState = true
        window.localStorage.removeItem(key)
      }
      window.localStorage.removeItem("vicfarm-session")
    } catch {
      /* ignore storage errors */
    }
    stateRef.current = stored
    setState(stored)

    const init = async () => {
      let cachedSession: Session | null = null
      try {
        const rawSession = window.localStorage.getItem(SESSION_KEY)
        if (rawSession) {
          const parsed = JSON.parse(rawSession) as Session
          if (parsed && parsed.mode === "supabase" && parsed.userId) {
            cachedSession = parsed
          }
        }
      } catch {
        /* ignore corrupted cached session */
      }

      const { queue: idbQueue, state: idbState } = await readBootData()
      if (!active) return
      if (hadLegacyState) {
        const clean = JSON.parse(JSON.stringify(initialState)) as FarmState
        writeOfflineQueue([]).catch(() => undefined)
        writeWorkspaceState(clean).catch(() => undefined)
        stateRef.current = clean
        setState(clean)
      } else if (idbState && Array.isArray(idbState.batches)) {
        const hydratedFromIdb: FarmState = migrateLegacyContactDetails({
          ...initialState,
          ...idbState,
          settings: { ...initialState.settings, ...(idbState.settings ?? {}) },
          syncQueue: idbQueue.length > 0 ? idbQueue : idbState.syncQueue ?? [],
        })
        stateRef.current = hydratedFromIdb
        setState(hydratedFromIdb)
      } else {
        if (idbQueue.length > 0) {
          const merged = { ...stateRef.current, syncQueue: idbQueue }
          stateRef.current = merged
          setState(merged)
        } else if (stateRef.current.syncQueue.length > 0) {
          writeOfflineQueue(stateRef.current.syncQueue).catch(() => undefined)
        }
        writeWorkspaceState(stateRef.current).catch(() => undefined)
      }

      if (isSupabaseConfigured) {
        // Open the workspace immediately from the cached session instead of
        // waiting for a possible token refresh round-trip; verify in background.
        if (cachedSession) {
          sessionRef.current = cachedSession
          setSession(cachedSession)
          setReady(true)
        }
        try {
          const { data } = await database.auth.getSession()
          if (!active) return
          const authUser = data.session?.user
          const accessToken = data.session?.access_token

          if (authUser) {
            const optimistic: Session =
              (cachedSession && cachedSession.userId === authUser.id
                ? cachedSession
                : null) ?? {
                userId: authUser.id,
                email: authUser.email ?? undefined,
                name:
                  (authUser.user_metadata?.full_name as string | undefined) ??
                  authUser.email ??
                  "Staff member",
                role: "attendant",
                mode: "supabase",
              }
            sessionRef.current = optimistic
            setSession(optimistic)
            setReady(true)

            // Refresh the true role and the cloud workspace in the background
            // so the app opens instantly from the local cache.
            void (async () => {
              try {
                const [profile] = await Promise.all([
                  fetchSecureProfile(accessToken),
                  hydrateFromSupabase(authUser.id),
                ])
                if (!active) return
                if (profile && profile.is_active === false) {
                  await database.auth.signOut()
                  sessionRef.current = null
                  setSession(null)
                  return
                }
                if (profile) {
                  const refreshed: Session = {
                    userId: authUser.id,
                    email: authUser.email ?? profile.email ?? undefined,
                    name: profile.full_name ?? optimistic.name,
                    role: (profile.role as Role) ?? optimistic.role,
                    mode: "supabase",
                  }
                  sessionRef.current = refreshed
                  setSession(refreshed)
                }
              } catch {
                /* keep the cached session and local data */
              }
            })()
            return
          }

          // No valid cloud session: drop any stale cached session.
          if (cachedSession) {
            sessionRef.current = null
            setSession(null)
          }
        } catch {
          /* network hiccup: keep the cached session and local data */
        }
        if (active) setReady(true)
        return
      }

      const allowLocalSession = process.env.NODE_ENV !== "production"
      if (allowLocalSession) {
        try {
          const rawSession = window.localStorage.getItem(SESSION_KEY)
          if (rawSession) {
            const parsed = JSON.parse(rawSession) as Session
            sessionRef.current = parsed
            setSession(parsed)
          }
        } catch {
          /* ignore corrupted session */
        }
      }
      if (active) setReady(true)
    }

    init()
    return () => {
      active = false
    }
  }, [hydrateFromSupabase])

  React.useEffect(() => {
    if (!ready) return

    // Persist locally at a calm pace instead of rewriting the whole blob
    // on every single keystroke-level state change.
    const persistTimer = window.setTimeout(() => {
      writeWorkspaceState(stateRef.current).catch(() => undefined)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current))
      } catch {
        /* IndexedDB remains primary storage if localStorage approaches 5MB quota */
      }
      writeOfflineQueue(stateRef.current.syncQueue).catch(() => undefined)
    }, 500)

    let cloudTimer: number | undefined
    if (
      isSupabaseConfigured &&
      online &&
      session?.mode === "supabase" &&
      session.userId &&
      cloudStatus === "connected" &&
      cloudHydratedRef.current
    ) {
      const userId = session.userId
      cloudTimer = window.setTimeout(() => {
        pushToCloud(userId).catch(() => undefined)
      }, 1300)
    }

    return () => {
      window.clearTimeout(persistTimer)
      if (cloudTimer) window.clearTimeout(cloudTimer)
    }
  }, [state, ready, online, session, cloudStatus, hydratedTick, pushToCloud])

  React.useEffect(() => {
    const flush = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current))
      } catch {
        /* ignore quota errors */
      }
      writeWorkspaceState(stateRef.current).catch(() => undefined)
    }
    window.addEventListener("pagehide", flush)
    return () => window.removeEventListener("pagehide", flush)
  }, [])

  // Pull the shared workspace copy periodically so records made on another
  // device appear here too, then let the state effect push anything merged in
  // from this device that the shared copy did not have yet.
  React.useEffect(() => {
    if (
      !isSupabaseConfigured ||
      !online ||
      session?.mode !== "supabase" ||
      cloudStatus !== "connected"
    ) {
      return
    }
    let cancelled = false
    const pullFromCloud = async () => {
      if (cancelled || !cloudHydratedRef.current) return
      if (syncInFlightRef.current) return
      if (Date.now() - lastChangeAtRef.current < 15_000) return
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return
      try {
        const [wsResult, ordersResult] = await Promise.all([
          database
            .from("farm_workspace_state")
            .select("state, updated_at")
            .eq("id", 1)
            .maybeSingle(),
          database
            .from("orders")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(100),
        ])
        if (cancelled) return
        const { data: ws, error } = wsResult
        if (error) return
        if (!ws?.state || typeof ws.state !== "object") return
        const stamp = ws.updated_at ? String(ws.updated_at) : null
        if (stamp && stamp === cloudUpdatedAtRef.current) return

        const rawCloud = ws.state as Partial<FarmState>
        const cloudState: FarmState = {
          ...initialState,
          ...rawCloud,
          settings: { ...initialState.settings, ...(rawCloud.settings ?? {}) },
        }
        if (Array.isArray(ordersResult.data) && ordersResult.data.length > 0) {
          cloudState.orders = [
            ...ordersResult.data.map((row) => mapCloudOrder(row)),
            ...cloudState.orders,
          ]
        }

      const merged = migrateLegacyContactDetails(
        mergeWorkspaceStates(stateRef.current, cloudState, "cloud")
      )
        const mergedJson = JSON.stringify(merged)
        const currentJson = JSON.stringify(stateRef.current)
        const cloudJson = JSON.stringify(cloudState)
        if (stamp) cloudUpdatedAtRef.current = stamp
        if (mergedJson !== currentJson) {
          stateRef.current = merged
          setState(merged)
        }
        if (mergedJson === cloudJson) {
          lastPushedJsonRef.current = mergedJson
        } else {
          const userId = sessionRef.current?.userId
          if (userId) void pushToCloud(userId, true).catch(() => undefined)
        }
      } catch {
        /* try again on the next interval */
      }
    }
    const interval = window.setInterval(() => {
      pullFromCloud().catch(() => undefined)
    }, 45_000)
    window.addEventListener("focus", pullFromCloud)
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        pullFromCloud().catch(() => undefined)
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange)
    return () => {
      cancelled = true
      window.clearInterval(interval)
      window.removeEventListener("focus", pullFromCloud)
      document.removeEventListener("visibilitychange", onVisibilityChange)
    }
  }, [online, session, cloudStatus, pushToCloud])

  React.useEffect(() => {
    if (!ready) return
    if (session) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    } else {
      window.localStorage.removeItem(SESSION_KEY)
    }
  }, [session, ready])

  React.useEffect(() => {
    const update = () => setBrowserOnline(navigator.onLine)
    update()
    window.addEventListener("online", update)
    window.addEventListener("offline", update)
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker
          .register("/sw.js", { updateViaCache: "none" })
          .catch(() => undefined)
      } else {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((reg) => reg.unregister())))
          .catch(() => undefined)
        if ("caches" in window) {
          caches
            .keys()
            .then((keys) =>
              Promise.all(
                keys
                  .filter((k) => k.startsWith("vicfarm-"))
                  .map((k) => caches.delete(k))
              )
            )
            .catch(() => undefined)
        }
      }
    }
    return () => {
      window.removeEventListener("online", update)
      window.removeEventListener("offline", update)
    }
  }, [])

  const apply = React.useCallback((mutator: (current: FarmState) => FarmState) => {
    const next = mutator(stateRef.current)
    lastChangeAtRef.current = Date.now()
    stateRef.current = next
    setState(next)
    return next
  }, [])

  const finish = React.useCallback(
    (
      next: FarmState,
      action: string,
      module: string,
      details: string,
      offlineMeta?: {
        idempotencyKey?: string
        payload?: Record<string, unknown>
      }
    ): FarmState => {
      const actor = sessionRef.current
      const entry: ActivityLog = {
        id: uid(),
        at: now(),
        actor: actor?.name ?? "Website visitor",
        role: actor?.role ?? "sales",
        action,
        module,
        details,
      }
      let result: FarmState = {
        ...next,
        activity: [entry, ...next.activity].slice(0, 300),
      }
      if (!onlineRef.current && OFFLINE_CAPABLE_MODULES.has(module)) {
        const queued: SyncItem = {
          id: uid(),
          idempotencyKey: offlineMeta?.idempotencyKey ?? uid(),
          module,
          summary: details,
          status: "pending",
          createdAt: now(),
          actor: actor?.name ?? "Staff",
          deviceId: getDeviceId(),
          payloadVersion: 1,
          payload: offlineMeta?.payload,
        }
        result = { ...result, syncQueue: [queued, ...result.syncQueue] }
      }
      return result
    },
    []
  )

  const actions = React.useMemo<FarmActions>(() => {
    const fail: (message: string) => never = (message) => {
      throw new Error(message)
    }

    const login = (name: string, role: Role) => {
      const trimmed = name.trim() || "Staff member"
      const matchedEmployee = stateRef.current.employees.find(
        (emp) => emp.name.toLowerCase() === trimmed.toLowerCase()
      )
      if (matchedEmployee && !matchedEmployee.active) {
        fail("Your account has been disabled. Contact the farm owner or manager.")
      }
      const nextSession: Session = { name: trimmed, role, mode: "demo" }
      sessionRef.current = nextSession
      setSession(nextSession)
      apply((current) => ({
        ...current,
        activity: [
          {
            id: uid(),
            at: now(),
            actor: nextSession.name,
            role,
            action: "login",
            module: "Access",
            details: `${nextSession.name} signed in as ${role} (local workspace)`,
          },
          ...current.activity,
        ].slice(0, 300),
      }))
    }

    const autoConfirmEmail = async (email: string): Promise<boolean> => {
      try {
        const res = await fetch("/api/auth/confirm-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        })
        return res.ok
      } catch {
        return false
      }
    }

    const signInWithEmail: FarmActions["signInWithEmail"] = async (
      email,
      password
    ) => {
      if (!isSupabaseConfigured)
        fail("Online sign-in is not available right now. Please try again later.")
      let signIn = await database.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signIn.error && /not confirmed/i.test(signIn.error.message)) {
        const activated = await autoConfirmEmail(email)
        if (activated) {
          signIn = await database.auth.signInWithPassword({
            email: email.trim(),
            password,
          })
        }
      }
      const { data, error } = signIn
      if (error || !data.user) {
        fail("We could not sign you in. Check your details or reset your password.")
      }
      const user = data.user
      let profile: ProfileLite | null = await fetchSecureProfile(signIn.data.session?.access_token)
      let profErr: { code?: string; message?: string } | null = null
      if (!profile) {
        const { data: storedProfile, error } = await database
          .from("profiles")
          .select("full_name, role, is_active, email")
          .eq("id", user.id)
          .maybeSingle()
        profile = storedProfile
        profErr = error
      }

      if (profErr && (profErr.code === "42P01" || profErr.message?.includes("does not exist"))) {
        setCloudStatus("schema_pending")
        fail("The online service is still being set up. Please try again shortly.")
      }
      if (profile && profile.is_active === false) {
        await database.auth.signOut()
        fail("Your account has been disabled. Contact the farm owner or manager.")
      }
      const liveSession: Session = {
        userId: user.id,
        email: user.email ?? profile?.email ?? email.trim(),
        name:
          profile?.full_name ??
          (user.user_metadata?.full_name as string | undefined) ??
          email.trim(),
        role: (profile?.role as Role) ?? "attendant",
        mode: "supabase",
      }
      sessionRef.current = liveSession
      setSession(liveSession)
      await hydrateFromSupabase(user.id)
    }

    const signUpWithEmail: FarmActions["signUpWithEmail"] = async (
      fullName,
      email,
      password
    ) => {
      if (!isSupabaseConfigured)
        fail("Online access is not available right now. Please try again later.")
      if (!fullName.trim()) fail("Enter your full name.")
      if (password.length < 8) fail("Password must be at least 8 characters.")
      const { data, error } = await database.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      })
      if (error) {
        fail(error.message || "Could not create account.")
      }
      const user = data.user
      if (data.session && user) {
        let profile: ProfileLite | null = await fetchSecureProfile(data.session.access_token)
        if (!profile) {
          const { data: storedProfile } = await database
            .from("profiles")
            .select("full_name, role")
            .eq("id", user.id)
            .maybeSingle()
          profile = storedProfile
        }
        const role = (profile?.role as Role) ?? "attendant"
        const liveSession: Session = {
          userId: user.id,
          email: user.email ?? email.trim(),
          name: profile?.full_name ?? fullName.trim(),
          role,
          mode: "supabase",
        }
        sessionRef.current = liveSession
        setSession(liveSession)
        await hydrateFromSupabase(user.id)
        return { needsConfirmation: false, role }
      }
      if (user) {
        const activated = await autoConfirmEmail(email)
        if (activated) {
          await signInWithEmail(email, password)
          return { needsConfirmation: false, role: sessionRef.current?.role }
        }
      }
      return { needsConfirmation: true }
    }

    const resetPassword: FarmActions["resetPassword"] = async (email) => {
      if (!isSupabaseConfigured) fail("Online access is not available right now. Please try again later.")
      if (!email.trim()) fail("Enter your email address first.")
      const { error } = await database.auth.resetPasswordForEmail(email.trim(), {
        redirectTo:
          typeof window !== "undefined"
            ? `${window.location.origin}/login`
            : undefined,
      })
      if (error) fail(error.message || "Could not send password reset email.")
    }

    const changePassword: FarmActions["changePassword"] = async (password) => {
      if (!isSupabaseConfigured)
        fail("Online access is not available right now. Please try again later.")
      if (password.length < 8) fail("Password must be at least 8 characters.")
      const { error } = await database.auth.updateUser({ password })
      if (error) fail(error.message || "Could not update your password.")
    }

    const logout = () => {
      if (sessionRef.current?.mode === "supabase" && isSupabaseConfigured) {
        database.auth.signOut().catch(() => undefined)
      }
      cloudHydratedRef.current = false
      sessionRef.current = null
      setSession(null)
    }

    const addBatch = (input: NewBatchInput): Batch => {
      const current = stateRef.current
      if (!input.name.trim()) fail("Enter a batch name.")
      if (!input.initialQty || input.initialQty <= 0)
        fail("Initial quantity must be greater than zero.")
      if (!input.houseId) fail("Select a poultry house.")
      const code = `BATCH-VIC-${String(current.batches.length + 1).padStart(3, "0")}`
      const batch: Batch = {
        id: uid(),
        code,
        name: input.name.trim(),
        type: input.type,
        breed: input.breed.trim(),
        houseId: input.houseId,
        initialQty: input.initialQty,
        arrivalDate: input.arrivalDate,
        ageAtArrivalDays: 0,
        supplierId: input.supplierId || undefined,
        purchaseCost: input.unitCost,
        status: input.type === "layer" ? "growing" : "growing",
      }
      let next: FarmState = {
        ...current,
        batches: [...current.batches, batch],
        flockMovements: [
          {
            id: uid(),
            date: input.arrivalDate,
            at: now(),
            batchId: batch.id,
            houseId: input.houseId,
            type: "opening",
            qty: input.initialQty,
            reason: "Batch arrival",
            actor: sessionRef.current?.name ?? "System",
            sourceId: batch.id,
          },
          ...(current.flockMovements ?? []),
        ],
      }
      if (input.unitCost > 0) {
        const totalCost = round2(input.unitCost * input.initialQty)
        const expenseId = uid()
        const expense: Expense = {
          id: expenseId,
          ref: `EXP-${String(next.expenses.length + 1).padStart(4, "0")}`,
          date: input.arrivalDate,
          category: "bird_purchase",
          description: `Bird purchase: ${input.initialQty} ${input.type}s (${code})`,
          amount: totalCost,
          method: "cash",
          payee: current.suppliers.find((s) => s.id === input.supplierId)?.name ?? "Supplier",
          notes: "",
          recordedBy: sessionRef.current?.name ?? "System",
          sourceType: "bird_purchase",
          sourceId: batch.id,
        }
        next = {
          ...next,
          expenses: [expense, ...next.expenses],
          purchases: [
            {
              id: uid(),
              ref: `PUR-${String(next.purchases.length + 1).padStart(4, "0")}`,
              date: input.arrivalDate,
              type: "birds",
              description: `${input.initialQty} ${input.type}s — ${code}`,
              supplierId: input.supplierId || undefined,
              total: totalCost,
              paid: true,
              expenseId,
            },
            ...next.purchases,
          ],
        }
      }
      next = finish(
        next,
        "record",
        "Flock",
        `${code} registered with ${input.initialQty} ${input.type}s`
      )
      apply(() => next)
      return batch
    }

    const transferBirds: FarmActions["transferBirds"] = (input) => {
      const current = stateRef.current
      const source = current.batches.find((b) => b.id === input.fromBatchId)
      if (!source) fail("Select a source batch.")
      if (!input.toHouseId) fail("Select a destination house.")
      if (source.houseId === input.toHouseId && !input.toBatchId)
        fail("Destination house must differ from the source house.")
      const live = batchLive(current, source.id)
      if (!input.qty || input.qty <= 0) fail("Transfer quantity must be greater than zero.")
      if (input.qty > live)
        fail(`Cannot transfer more than ${live} live birds in ${source.code}.`)
      if (!input.reason.trim()) fail("Enter a reason for the transfer.")

      const actor = sessionRef.current?.name ?? "System"
      const timestamp = now()
      const today = todayISO()
      const toHouse = current.houses.find((h) => h.id === input.toHouseId)
      const fromHouse = current.houses.find((h) => h.id === source.houseId)

      let updatedBatches = current.batches
      const newMovements: FlockMovement[] = []

      if (input.qty === live && !input.toBatchId) {
        updatedBatches = current.batches.map((b) =>
          b.id === source.id ? { ...b, houseId: input.toHouseId } : b
        )
        newMovements.push(
          {
            id: uid(),
            date: today,
            at: timestamp,
            batchId: source.id,
            houseId: source.houseId,
            toHouseId: input.toHouseId,
            type: "transfer_out",
            qty: -input.qty,
            reason: input.reason.trim(),
            actor,
          },
          {
            id: uid(),
            date: today,
            at: timestamp,
            batchId: source.id,
            houseId: input.toHouseId,
            toHouseId: input.toHouseId,
            type: "transfer_in",
            qty: input.qty,
            reason: input.reason.trim(),
            actor,
          }
        )
      } else {
        let destBatchId = input.toBatchId
        if (!destBatchId) {
          const splitCode = `${source.code}-T${String(
            current.batches.filter((b) => b.code.startsWith(source.code)).length
          )}`
          const splitBatch: Batch = {
            id: uid(),
            code: splitCode,
            name: `${source.name} (${toHouse?.name ?? "Transferred"})`,
            type: source.type,
            breed: source.breed,
            houseId: input.toHouseId,
            initialQty: 0,
            arrivalDate: source.arrivalDate,
            ageAtArrivalDays: source.ageAtArrivalDays,
            supplierId: source.supplierId,
            purchaseCost: source.purchaseCost,
            status: source.status,
            notes: `Transferred ${input.qty} birds from ${source.code}`,
          }
          updatedBatches = [...updatedBatches, splitBatch]
          destBatchId = splitBatch.id
          newMovements.push({
            id: uid(),
            date: today,
            at: timestamp,
            batchId: destBatchId,
            houseId: input.toHouseId,
            type: "opening",
            qty: 0,
            reason: `Split transfer from ${source.code}`,
            actor,
          })
        }
        newMovements.push(
          {
            id: uid(),
            date: today,
            at: timestamp,
            batchId: source.id,
            houseId: source.houseId,
            toHouseId: input.toHouseId,
            type: "transfer_out",
            qty: -input.qty,
            reason: input.reason.trim(),
            actor,
          },
          {
            id: uid(),
            date: today,
            at: timestamp,
            batchId: destBatchId,
            houseId: input.toHouseId,
            type: "transfer_in",
            qty: input.qty,
            reason: `Transfer from ${source.code}: ${input.reason.trim()}`,
            actor,
          }
        )
      }

      const next = finish(
        {
          ...current,
          batches: updatedBatches,
          flockMovements: [...newMovements, ...(current.flockMovements ?? [])],
        },
        "transfer",
        "Flock",
        `Transferred ${input.qty} birds from ${source.code} (${fromHouse?.name ?? source.houseId}) to ${toHouse?.name ?? input.toHouseId}`
      )
      apply(() => next)
    }

    const adjustBatchQty = (batchId: string, delta: number, reason: string) => {
      const current = stateRef.current
      const batch = current.batches.find((b) => b.id === batchId)
      if (!batch) fail("Batch not found.")
      if (!delta) fail("Enter a non-zero adjustment.")
      if (!reason.trim()) fail("A reason is required for a batch quantity adjustment.")
      const live = batchLive(current, batchId)
      if (live + delta < 0)
        fail(`Adjustment would make live count negative (current live: ${live}).`)
      const next = finish(
        {
          ...current,
          flockMovements: [
            {
              id: uid(),
              date: todayISO(),
              at: now(),
              batchId,
              houseId: batch.houseId,
              type: "adjustment",
              qty: delta,
              reason: reason.trim(),
              actor: sessionRef.current?.name ?? "System",
            },
            ...(current.flockMovements ?? []),
          ],
        },
        "adjust",
        "Flock",
        `${batch.code}: ${delta > 0 ? "+" : ""}${delta} birds — ${reason.trim()}`
      )
      apply(() => next)
    }

    const recordMortality: FarmActions["recordMortality"] = (input) => {
      const current = stateRef.current
      if (!input.batchId) fail("Select a batch.")
      if (!input.qty || input.qty <= 0) fail("Deaths must be greater than zero.")
      const live = batchLive(current, input.batchId)
      if (input.qty > live)
        fail(`Cannot record more deaths than the ${live} live birds in this batch.`)
      const batch = current.batches.find((entry) => entry.id === input.batchId)
      const mortalityId = uid()
      const next = finish(
        {
          ...current,
          mortality: [
            {
              id: mortalityId,
              date: input.date,
              batchId: input.batchId,
              qty: input.qty,
              reason: input.reason || "Unknown",
              observations: input.observations,
              reportedBy: sessionRef.current?.name ?? "System",
            },
            ...current.mortality,
          ],
          flockMovements: [
            {
              id: uid(),
              date: input.date,
              at: now(),
              batchId: input.batchId,
              houseId: batch?.houseId ?? "",
              type: "mortality",
              qty: -input.qty,
              reason: input.reason || "Unknown",
              actor: sessionRef.current?.name ?? "System",
              sourceId: mortalityId,
            },
            ...(current.flockMovements ?? []),
          ],
        },
        "record",
        "Mortality",
        `${input.qty} deaths recorded for ${batch?.code ?? "batch"} (${live - input.qty} live)`,
        {
          payload: {
            kind: "mortality",
            batchId: input.batchId,
            date: input.date,
            qty: input.qty,
          },
        }
      )
      apply(() => next)
    }

    const recordEggProduction = (input: NewEggProductionInput): EggRecord => {
      const current = stateRef.current
      if (!input.batchId) fail("Select a layer batch.")
      const batch = current.batches.find((entry) => entry.id === input.batchId)
      if (!batch) fail("Select a layer batch.")
      if (batch.type !== "layer") fail("Eggs can only be recorded for a layer batch.")
      if (!input.houseId) fail("Select a poultry house.")
      if (!input.total || input.total <= 0)
        fail("Total eggs collected must be greater than zero.")
      const bad = input.broken + input.dirty + input.rejected
      if (bad > input.total)
        fail("Broken, dirty and rejected eggs cannot exceed the total collected.")
      const record: EggRecord = {
        id: uid(),
        date: input.date,
        houseId: input.houseId,
        batchId: input.batchId,
        total: input.total,
        broken: input.broken,
        dirty: input.dirty,
        rejected: input.rejected,
        notes: input.notes,
        recordedBy: sessionRef.current?.name ?? "System",
      }
      const next = finish(
        { ...current, eggProduction: [record, ...current.eggProduction] },
        "record",
        "Egg Production",
        `${input.total} eggs collected, ${eggGood(record)} good (stock now ${eggStock(current) + eggGood(record)})`,
        {
          payload: {
            kind: "egg_production",
            date: input.date,
            houseId: input.houseId,
            batchId: input.batchId,
            total: input.total,
            good: eggGood(record),
          },
        }
      )
      apply(() => next)
      return record
    }

    const adjustEggStock = (delta: number, reason: string) => {
      const current = stateRef.current
      if (!delta) fail("Enter a non-zero adjustment.")
      if (!reason.trim()) fail("A reason is required for an egg stock adjustment.")
      if (eggStock(current) + delta < 0)
        fail(`Adjustment would make egg stock negative (available: ${eggStock(current)}).`)
      const next = finish(
        {
          ...current,
          eggAdjustments: [
            {
              id: uid(),
              date: todayISO(),
              delta,
              reason,
              by: sessionRef.current?.name ?? "System",
            },
            ...current.eggAdjustments,
          ],
        },
        "adjust",
        "Egg Stock",
        `${delta > 0 ? "+" : ""}${delta} eggs — ${reason}`
      )
      apply(() => next)
    }

    const purchaseFeed = (input: FeedPurchaseInput) => {
      const current = stateRef.current
      const product = current.feedProducts.find((item) => item.id === input.productId)
      if (!product) fail("Select a feed product.")
      if (!input.bags || input.bags <= 0) fail("Number of bags must be greater than zero.")
      if (input.costPerBag < 0) fail("Cost cannot be negative.")
      const qtyKg = round2(input.bags * product.bagSizeKg)
      const total = round2(input.bags * input.costPerBag)
      const paidNow =
        input.amountPaid !== undefined
          ? Math.max(0, Math.min(total, round2(input.amountPaid)))
          : input.paid
            ? total
            : 0
      const isFullyPaid = paidNow >= total - 0.001
      const purchaseId = uid()
      const expenseId = uid()
      const purchase: FeedPurchase = {
        id: purchaseId,
        date: input.date,
        productId: product.id,
        bags: input.bags,
        qtyKg,
        costPerBag: input.costPerBag,
        supplierId: input.supplierId || undefined,
        paid: isFullyPaid,
        amountPaid: paidNow,
        notes: input.notes,
      }
      const expense: Expense = {
        id: expenseId,
        ref: `EXP-${String(current.expenses.length + 1).padStart(4, "0")}`,
        date: input.date,
        category: "feed",
        description: `Feed purchase: ${input.bags} bags ${product.name}`,
        amount: total,
        method: "cash",
        payee:
          current.suppliers.find((supplier) => supplier.id === input.supplierId)
            ?.name ?? "Supplier",
        notes: input.notes,
        recordedBy: sessionRef.current?.name ?? "System",
        sourceType: "feed_purchase",
        sourceId: purchaseId,
      }
      const next = finish(
        {
          ...current,
          feedPurchases: [purchase, ...current.feedPurchases],
          purchases: [
            {
              id: uid(),
              ref: `PUR-${String(current.purchases.length + 1).padStart(4, "0")}`,
              date: input.date,
              type: "feed",
              description: `${input.bags} bags ${product.name}`,
              supplierId: input.supplierId || undefined,
              total,
              paid: isFullyPaid,
              amountPaid: paidNow,
              expenseId,
            },
            ...current.purchases,
          ],
          expenses: total > 0 ? [expense, ...current.expenses] : current.expenses,
        },
        "purchase",
        "Feed",
        `${input.bags} bags ${product.name} (+${qtyKg} kg) for ${naira(total)}`
      )
      apply(() => next)
    }

    const issueFeed = (input: FeedIssueInput) => {
      const current = stateRef.current
      const product = current.feedProducts.find((item) => item.id === input.productId)
      if (!product) fail("Select a feed product.")
      if (!input.qtyKg || input.qtyKg <= 0)
        fail("Quantity issued must be greater than zero.")
      const stock = feedStockKg(current, input.productId)
      if (input.qtyKg > stock)
        fail(`Not enough ${product.name} in stock (available: ${stock} kg).`)
      const issue: FeedIssue = {
        id: uid(),
        date: input.date,
        productId: input.productId,
        qtyKg: input.qtyKg,
        batchId: input.batchId || undefined,
        houseId: input.houseId || undefined,
        reason: input.reason,
        issuedBy: sessionRef.current?.name ?? "System",
      }
      const next = finish(
        { ...current, feedIssues: [issue, ...current.feedIssues] },
        "issue",
        "Feed",
        `${input.qtyKg} kg ${product.name} issued (remaining ${stock - input.qtyKg} kg)`,
        {
          payload: {
            kind: "feed_issue",
            productId: input.productId,
            qtyKg: input.qtyKg,
            batchId: input.batchId,
            date: input.date,
          },
        }
      )
      apply(() => next)
    }

    const updateFeedProduct = (productId: string, patch: Partial<FeedProduct>) => {
      const current = stateRef.current
      const product = current.feedProducts.find((entry) => entry.id === productId)
      if (!product) fail("Feed product not found.")
      if (patch.name !== undefined && !patch.name.trim()) fail("Product name cannot be empty.")
      if (patch.bagSizeKg !== undefined && patch.bagSizeKg <= 0)
        fail("Bag size must be greater than zero.")
      if (patch.openingKg !== undefined && patch.openingKg < 0)
        fail("Opening quantity cannot be negative.")
      if (patch.minKg !== undefined && patch.minKg < 0)
        fail("Minimum stock cannot be negative.")
      const next = finish(
        {
          ...current,
          feedProducts: current.feedProducts.map((entry) =>
            entry.id === productId ? { ...entry, ...patch, name: patch.name?.trim() ?? entry.name } : entry
          ),
        },
        "update",
        "Feed",
        `Feed product ${product.name} updated`
      )
      apply(() => next)
    }

    const addHealthRecord = (input: HealthInput) => {
      const current = stateRef.current
      if (!input.batchId) fail("Select a batch.")
      if (!input.title.trim()) fail("Enter a title for the health record.")
      const record: HealthRecord = { id: uid(), ...input }
      const next = finish(
        { ...current, healthRecords: [record, ...current.healthRecords] },
        "record",
        "Health",
        `${input.title} recorded for ${current.batches.find((b) => b.id === input.batchId)?.code ?? "batch"}`,
        {
          payload: {
            kind: "health",
            batchId: input.batchId,
            date: input.date,
            title: input.title,
          },
        }
      )
      apply(() => next)
    }

    const addVaccination = (input: VaccinationInput) => {
      const current = stateRef.current
      if (!input.batchId) fail("Select a batch.")
      if (!input.vaccine.trim()) fail("Enter the vaccine name.")
      if (!input.scheduledDate) fail("Choose a scheduled date.")
      const vaccination: Vaccination = {
        id: uid(),
        batchId: input.batchId,
        vaccine: input.vaccine.trim(),
        scheduledDate: input.scheduledDate,
        notes: input.notes,
      }
      const next = finish(
        { ...current, vaccinations: [vaccination, ...current.vaccinations] },
        "schedule",
        "Health",
        `${vaccination.vaccine} scheduled for ${input.scheduledDate}`
      )
      apply(() => next)
    }

    const completeVaccination = (id: string, administeredDate: string) => {
      const current = stateRef.current
      const vaccination = current.vaccinations.find((entry) => entry.id === id)
      if (!vaccination) fail("Vaccination not found.")
      const next = finish(
        {
          ...current,
          vaccinations: current.vaccinations.map((entry) =>
            entry.id === id ? { ...entry, administeredDate } : entry
          ),
        },
        "complete",
        "Health",
        `${vaccination.vaccine} administered on ${administeredDate}`
      )
      apply(() => next)
    }

    const addInventoryItem = (input: InventoryItemInput): InventoryItem => {
      const current = stateRef.current
      if (!input.name.trim()) fail("Enter an item name.")
      if (input.openingQty < 0) fail("Opening quantity cannot be negative.")
      const item: InventoryItem = { id: uid(), ...input }
      const next = finish(
        { ...current, inventoryItems: [item, ...current.inventoryItems] },
        "record",
        "Inventory",
        `${item.name} added with ${item.openingQty} ${item.unit}`
      )
      apply(() => next)
      return item
    }

    const updateInventoryItem = (itemId: string, patch: Partial<InventoryItemInput>) => {
      const current = stateRef.current
      const item = current.inventoryItems.find((entry) => entry.id === itemId)
      if (!item) fail("Inventory item not found.")
      if (patch.name !== undefined && !patch.name.trim()) fail("Item name cannot be empty.")
      if (patch.openingQty !== undefined && patch.openingQty < 0)
        fail("Opening quantity cannot be negative.")
      if (patch.minQty !== undefined && patch.minQty < 0)
        fail("Minimum stock cannot be negative.")
      const next = finish(
        {
          ...current,
          inventoryItems: current.inventoryItems.map((entry) =>
            entry.id === itemId
              ? { ...entry, ...patch, name: patch.name?.trim() ?? entry.name }
              : entry
          ),
        },
        "update",
        "Inventory",
        `Inventory item ${item.name} updated`
      )
      apply(() => next)
    }

    const adjustInventory = (itemId: string, delta: number, reason: string) => {
      const current = stateRef.current
      const item = current.inventoryItems.find((entry) => entry.id === itemId)
      if (!item) fail("Item not found.")
      if (!delta) fail("Enter a non-zero adjustment.")
      if (!reason.trim()) fail("A reason is required.")
      const stock = inventoryStock(current, itemId)
      if (stock + delta < 0)
        fail(`Adjustment would make ${item.name} stock negative (available: ${stock}).`)
      const next = finish(
        {
          ...current,
          inventoryMovements: [
            {
              id: uid(),
              date: todayISO(),
              itemId,
              delta,
              reason,
              by: sessionRef.current?.name ?? "System",
            },
            ...current.inventoryMovements,
          ],
        },
        "adjust",
        "Inventory",
        `${item.name}: ${delta > 0 ? "+" : ""}${delta} ${item.unit} — ${reason}`
      )
      apply(() => next)
    }

    const addCustomer = (input: Omit<Customer, "id">): Customer => {
      const current = stateRef.current
      if (!input.name.trim()) fail("Enter the customer name.")
      const customer: Customer = { id: uid(), ...input }
      const next = finish(
        { ...current, customers: [customer, ...current.customers] },
        "record",
        "Customers",
        `${customer.name} added`
      )
      apply(() => next)
      return customer
    }

    const addSupplier = (input: Omit<Supplier, "id">): Supplier => {
      const current = stateRef.current
      if (!input.name.trim()) fail("Enter the supplier name.")
      const supplier: Supplier = { id: uid(), ...input }
      const next = finish(
        { ...current, suppliers: [supplier, ...current.suppliers] },
        "record",
        "Suppliers",
        `${supplier.name} added`
      )
      apply(() => next)
      return supplier
    }

    const recordSupplierPayment = (input: SupplierPaymentInput) => {
      const current = stateRef.current
      const purchase = current.purchases.find((p) => p.id === input.purchaseId)
      if (!purchase) fail("Purchase not found.")
      const remaining = purchaseBalance(current, purchase)
      if (!input.amount || input.amount <= 0)
        fail("Payment amount must be greater than zero.")
      if (input.amount > remaining + 0.001)
        fail(`Payment exceeds remaining balance of ${naira(remaining)}.`)
      const payment: SupplierPayment = {
        id: uid(),
        purchaseId: purchase.id,
        supplierId: purchase.supplierId ?? "",
        date: todayISO(),
        amount: round2(input.amount),
        method: input.method,
        reference: input.reference,
        paidBy: sessionRef.current?.name ?? "System",
      }
      const nextRemaining = Math.max(0, round2(remaining - input.amount))
      const next = finish(
        {
          ...current,
          supplierPayments: [payment, ...(current.supplierPayments ?? [])],
          purchases: current.purchases.map((p) =>
            p.id === purchase.id ? { ...p, paid: nextRemaining <= 0.001 } : p
          ),
        },
        "payment",
        "Suppliers",
        `${naira(input.amount)} paid to supplier for ${purchase.ref}`
      )
      apply(() => next)
    }

    const addEmployee = (input: Omit<Employee, "id">): Employee => {
      const current = stateRef.current
      if (!input.name.trim()) fail("Enter the employee name.")
      const employee: Employee = { id: uid(), ...input }
      const next = finish(
        { ...current, employees: [employee, ...current.employees] },
        "record",
        "Employees",
        `${employee.name} added as ${employee.role}`
      )
      apply(() => next)
      return employee
    }

    const updateEmployee = (id: string, patch: Partial<Employee>) => {
      const current = stateRef.current
      const employee = current.employees.find((entry) => entry.id === id)
      if (!employee) fail("Employee not found.")
      const next = finish(
        {
          ...current,
          employees: current.employees.map((entry) =>
            entry.id === id ? { ...entry, ...patch } : entry
          ),
        },
        "update",
        "Employees",
        `${employee.name} updated (${patch.role ?? patch.active !== undefined ? "role/status" : "details"})`
      )
      apply(() => next)
    }

    const listStaffAccounts: FarmActions["listStaffAccounts"] = async () => {
      if (!isSupabaseConfigured) fail("Online access is not available right now. Please try again later.")
      if (sessionRef.current?.mode !== "supabase")
        fail("Sign in with your owner account to view staff logins.")
      const { data: authData } = await database.auth.getSession()
      const token = authData.session?.access_token
      if (!token) fail("Your session has expired. Sign in again.")
      const res = await fetch("/api/employees", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      })
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string
        accounts?: StaffAccount[]
      }
      if (!res.ok || !payload.accounts) {
        fail(payload.error || "Could not load staff accounts. Please try again.")
      }
      return payload.accounts
    }

    const createStaffAccount: FarmActions["createStaffAccount"] = async (input) => {
      if (!isSupabaseConfigured) fail("Online access is not available right now. Please try again later.")
      if (sessionRef.current?.mode !== "supabase")
        fail("Sign in with your owner account to add staff logins.")
      const { data: authData } = await database.auth.getSession()
      const token = authData.session?.access_token
      if (!token) fail("Your session has expired. Sign in again.")
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      })
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string
        account?: StaffAccount
      }
      if (!res.ok || !payload.account) {
        fail(payload.error || "Could not create the staff account.")
      }
      apply((current) => ({
        ...current,
        activity: [
          {
            id: uid(),
            at: now(),
            actor: sessionRef.current?.name ?? "Owner",
            role: sessionRef.current?.role ?? "owner",
            action: "create",
            module: "Access",
            details: `Staff login created for ${input.fullName.trim()} (${input.role})`,
          },
          ...current.activity,
        ].slice(0, 300),
      }))
      return payload.account
    }

    const updateStaffRole: FarmActions["updateStaffRole"] = async (profileId, role) => {
      if (!isSupabaseConfigured) fail("Online access is not available right now. Please try again later.")
      if (sessionRef.current?.mode !== "supabase")
        fail("Sign in with your owner account to change staff roles.")
      if (sessionRef.current?.userId === profileId && role !== "owner")
        fail("You cannot remove your own owner access.")
      const { data: authData } = await database.auth.getSession()
      const token = authData.session?.access_token
      if (!token) fail("Your session has expired. Sign in again.")
      const res = await fetch("/api/employees", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ profileId, role }),
      })
      const payload = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) fail(payload.error || "Could not update the staff role.")
      apply((current) => ({
        ...current,
        activity: [
          {
            id: uid(),
            at: now(),
            actor: sessionRef.current?.name ?? "Owner",
            role: sessionRef.current?.role ?? "owner",
            action: "update",
            module: "Access",
            details: `Staff role changed to ${role}`,
          },
          ...current.activity,
        ].slice(0, 300),
      }))
    }

    const setStaffAccountActive: FarmActions["setStaffAccountActive"] = async (
      profileId,
      active
    ) => {
      if (!isSupabaseConfigured) fail("Online access is not available right now. Please try again later.")
      if (sessionRef.current?.mode !== "supabase")
        fail("Sign in with your owner account to change staff access.")
      if (sessionRef.current?.userId === profileId && !active)
        fail("You cannot disable your own account.")
      const { data: authData } = await database.auth.getSession()
      const token = authData.session?.access_token
      if (!token) fail("Your session has expired. Sign in again.")
      const res = await fetch("/api/employees", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ profileId, isActive: active }),
      })
      const payload = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) fail(payload.error || "Could not update the staff account.")
      apply((current) => ({
        ...current,
        activity: [
          {
            id: uid(),
            at: now(),
            actor: sessionRef.current?.name ?? "Owner",
            role: sessionRef.current?.role ?? "owner",
            action: "update",
            module: "Access",
            details: `Staff login ${active ? "enabled" : "disabled"}`,
          },
          ...current.activity,
        ].slice(0, 300),
      }))
    }

    const recordSale = (input: NewSaleInput): Sale => {
      if (!onlineRef.current)
        fail("Sales and payments require an active connection so stock and receipts stay confirmed.")
      const current = stateRef.current
      if (input.items.length === 0) fail("Add at least one sale item.")
      const items: SaleItem[] = []
      let eggCount = 0
      const birdNeeds = new Map<string, number>()

      input.items.forEach((raw) => {
        if (!raw.qty || raw.qty <= 0)
          fail("Every sale item needs a quantity greater than zero.")
        if (raw.unitPrice < 0) fail("Unit price cannot be negative.")
        if (raw.kind === "egg") {
          const unit = current.eggUnits.find((entry) => entry.id === raw.eggUnitId)
          if (!unit) fail("Select an egg packaging unit.")
          eggCount += raw.qty * unit.eggsPerUnit
          items.push({
            id: uid(),
            kind: "egg",
            description: `Fresh eggs — ${unit.name}`,
            unit: unit.unit,
            qty: raw.qty,
            unitPrice: raw.unitPrice,
            lineTotal: round2(raw.qty * raw.unitPrice),
            eggsPerUnit: unit.eggsPerUnit,
          })
        } else {
          const batch = current.batches.find((entry) => entry.id === raw.batchId)
          if (!batch) fail("Select a batch for the live bird sale.")
          birdNeeds.set(batch.id, (birdNeeds.get(batch.id) ?? 0) + raw.qty)
          items.push({
            id: uid(),
            kind: "bird",
            description: `Live ${batch.type}s — ${batch.code}`,
            unit: "bird",
            qty: raw.qty,
            unitPrice: raw.unitPrice,
            lineTotal: round2(raw.qty * raw.unitPrice),
            batchId: batch.id,
          })
        }
      })

      const availableEggs = eggStock(current)
      if (eggCount > availableEggs)
        fail(`Not enough egg stock (available: ${availableEggs} eggs).`)

      birdNeeds.forEach((need, batchId) => {
        const live = batchLive(current, batchId)
        if (need > live) {
          const batch = current.batches.find((entry) => entry.id === batchId)
          fail(`Not enough live birds in ${batch?.code ?? "batch"} (available: ${live}).`)
        }
      })

      const subtotal = round2(items.reduce((sum, item) => sum + item.lineTotal, 0))
      if (input.discount < 0 || input.discount > subtotal)
        fail("Discount must be between zero and the subtotal.")
      const total = round2(subtotal - input.discount)
      if (input.amountPaid < 0 || input.amountPaid > total)
        fail("Amount paid must be between zero and the sale total.")

      let customerId = input.customerId
      let newCustomer: Customer | undefined
      if (!customerId) {
        const match = current.customers.find(
          (entry) => input.customerPhone && entry.phone === input.customerPhone
        )
        if (match) {
          customerId = match.id
        } else if (input.customerName.trim()) {
          newCustomer = {
            id: uid(),
            name: input.customerName.trim(),
            phone: input.customerPhone.trim(),
            address: "",
            type: "individual",
            notes: "Created from a sale",
          }
          customerId = newCustomer.id
        }
      }

      const saleId = uid()
      const initialPaymentStatus =
        input.amountPaid > 0 && input.paymentConfirmed === false
          ? "pending"
          : "confirmed"
      const sale: Sale = {
        id: saleId,
        number: `VF-${todayISO().replace(/-/g, "")}-${String(current.sales.length + 1).padStart(3, "0")}-${saleId.slice(0, 4).toUpperCase()}`,
        date: todayISO(),
        customerId,
        customerName:
          input.customerName.trim() ||
          current.customers.find((entry) => entry.id === customerId)?.name ||
          "Walk-in customer",
        customerPhone: input.customerPhone.trim(),
        items,
        subtotal,
        discount: input.discount,
        total,
        amountPaidAtSale: input.amountPaid,
        initialPaymentStatus,
        method: input.method,
        status: "completed",
        notes: input.notes,
        recordedBy: sessionRef.current?.name ?? "System",
        idempotencyKey: uid(),
      }

      const saleMovements: FlockMovement[] = []
      birdNeeds.forEach((qty, batchId) => {
        const batch = current.batches.find((entry) => entry.id === batchId)
        saleMovements.push({
          id: uid(),
          date: todayISO(),
          at: now(),
          batchId,
          houseId: batch?.houseId ?? "",
          type: "sale",
          qty: -qty,
          reason: `Sale ${sale.number}`,
          actor: sessionRef.current?.name ?? "System",
          sourceId: saleId,
        })
      })

      const next = finish(
        {
          ...current,
          sales: [sale, ...current.sales],
          flockMovements: [...saleMovements, ...(current.flockMovements ?? [])],
          customers: newCustomer
            ? [newCustomer, ...current.customers]
            : current.customers,
        },
        "sale",
        "Sales",
        `${sale.number} — ${naira(total)}, ${initialPaymentStatus === "pending" ? "transfer pending" : `paid ${naira(input.amountPaid)}`}`
      )
      apply(() => next)
      return sale
    }

    const recordPayment = (input: PaymentInput) => {
      if (!onlineRef.current)
        fail("Payments require an active connection so balances stay accurate.")
      const current = stateRef.current
      const sale = current.sales.find((entry) => entry.id === input.saleId)
      if (!sale) fail("Sale not found.")
      if (sale.status !== "completed") fail("Cannot pay a voided sale.")
      const balance = saleBalance(current, sale)
      if (!input.amount || input.amount <= 0)
        fail("Payment amount must be greater than zero.")
      if (input.amount > balance + 0.001)
        fail(`Payment exceeds the outstanding balance of ${naira(balance)}.`)
      const status = input.status ?? "confirmed"
      const payment: Payment = {
        id: uid(),
        saleId: sale.id,
        date: todayISO(),
        amount: round2(input.amount),
        method: input.method,
        status,
        reference: input.reference,
        receivedBy: sessionRef.current?.name ?? "System",
      }
      const next = finish(
        { ...current, payments: [payment, ...current.payments] },
        "payment",
        "Sales",
        `${naira(input.amount)} ${status === "pending" ? "logged (pending confirmation)" : "received"} for ${sale.number}`
      )
      apply(() => next)
    }

    const confirmPayment = (paymentId: string) => {
      const current = stateRef.current
      const payment = current.payments.find((p) => p.id === paymentId)
      if (!payment) fail("Payment not found.")
      const sale = current.sales.find((s) => s.id === payment.saleId)
      const next = finish(
        {
          ...current,
          payments: current.payments.map((p) =>
            p.id === paymentId ? { ...p, status: "confirmed" as const } : p
          ),
        },
        "confirm",
        "Sales",
        `Confirmed payment of ${naira(payment.amount)} for ${sale?.number ?? payment.saleId}`
      )
      apply(() => next)
    }

    const confirmSaleInitialPayment = (saleId: string) => {
      const current = stateRef.current
      const sale = current.sales.find((s) => s.id === saleId)
      if (!sale) fail("Sale not found.")
      const next = finish(
        {
          ...current,
          sales: current.sales.map((s) =>
            s.id === saleId ? { ...s, initialPaymentStatus: "confirmed" as const } : s
          ),
        },
        "confirm",
        "Sales",
        `Confirmed ${naira(sale.amountPaidAtSale)} initial transfer/POS payment for ${sale.number}`
      )
      apply(() => next)
    }

    const voidSale = (saleId: string, reason: string) => {
      const current = stateRef.current
      const sale = current.sales.find((entry) => entry.id === saleId)
      if (!sale) fail("Sale not found.")
      if (sale.status === "voided") fail("This sale is already voided.")
      if (!reason.trim()) fail("A reason is required to void a sale.")
      const reversalMovements: FlockMovement[] = sale.items
        .filter((item) => item.kind === "bird" && item.batchId)
        .map((item) => {
          const batch = current.batches.find((b) => b.id === item.batchId)
          return {
            id: uid(),
            date: todayISO(),
            at: now(),
            batchId: item.batchId!,
            houseId: batch?.houseId ?? "",
            type: "addition" as const,
            qty: item.qty,
            reason: `Voided ${sale.number}: ${reason.trim()}`,
            actor: sessionRef.current?.name ?? "System",
            sourceId: sale.id,
          }
        })
      const next = finish(
        {
          ...current,
          sales: current.sales.map((entry) =>
            entry.id === saleId
              ? { ...entry, status: "voided", voidReason: reason.trim() }
              : entry
          ),
          flockMovements: [...reversalMovements, ...(current.flockMovements ?? [])],
        },
        "void",
        "Sales",
        `${sale.number} voided — ${reason}`
      )
      apply(() => next)
    }

    const addExpense = (input: ExpenseInput): Expense => {
      const current = stateRef.current
      if (!input.description.trim()) fail("Enter an expense description.")
      if (!input.amount || input.amount <= 0)
        fail("Expense amount must be greater than zero.")
      const expense: Expense = {
        id: uid(),
        ref: `EXP-${String(current.expenses.length + 1).padStart(4, "0")}`,
        date: input.date,
        category: input.category,
        description: input.description.trim(),
        amount: round2(input.amount),
        method: input.method,
        payee: input.payee.trim(),
        batchId: input.batchId || undefined,
        notes: input.notes,
        recordedBy: sessionRef.current?.name ?? "System",
      }
      const next = finish(
        { ...current, expenses: [expense, ...current.expenses] },
        "record",
        "Expenses",
        `${expense.ref} — ${naira(expense.amount)} (${expense.category})`
      )
      apply(() => next)
      return expense
    }

    const addEnquiry = (input: EnquiryInput, options?: { skipRemote?: boolean }): Order => {
      const current = stateRef.current
      if (!input.name.trim()) fail("Enter your name.")
      if (!input.phone.trim()) fail("Enter your phone number.")
      if (!input.quantity || input.quantity <= 0)
        fail("Enter the quantity you need.")
      const orderId = uid()
      const order: Order = {
        id: orderId,
        ref: `ORD-${todayISO().replace(/-/g, "").slice(2)}-${String(current.orders.length + 1).padStart(3, "0")}-${orderId.slice(0, 3).toUpperCase()}`,
        name: input.name.trim(),
        phone: input.phone.trim(),
        email: input.email.trim(),
        product: input.product,
        quantity: input.quantity,
        unit: input.unit,
        preference: input.preference,
        message: input.message.trim(),
        status: "new",
        createdAt: now(),
      }
      const next = finish(
        { ...current, orders: [order, ...current.orders] },
        "enquiry",
        "Orders",
        `${order.ref} — ${order.name} requested ${order.quantity} ${order.unit} of ${order.product}`
      )
      apply(() => next)
      if (!options?.skipRemote && isSupabaseConfigured && onlineRef.current) {
        database
          .rpc("submit_website_enquiry", {
            p_name: order.name,
            p_phone: order.phone,
            p_email: order.email || null,
            p_product: order.product,
            p_quantity: order.quantity,
            p_unit: order.unit,
            p_preference: order.preference,
            p_message: order.message || null,
          })
          .then(() => undefined, () => undefined)
      }
      return order
    }

    const setOrderStatus = (id: string, status: OrderStatus) => {
      const current = stateRef.current
      const order = current.orders.find((entry) => entry.id === id)
      if (!order) fail("Order not found.")
      const next = finish(
        {
          ...current,
          orders: current.orders.map((entry) =>
            entry.id === id ? { ...entry, status } : entry
          ),
        },
        "update",
        "Orders",
        `${order.ref} marked ${status}`
      )
      apply(() => next)
    }

    const assignOrder = (id: string, assignee: string) => {
      const current = stateRef.current
      const order = current.orders.find((entry) => entry.id === id)
      if (!order) fail("Enquiry not found.")
      const next = finish(
        {
          ...current,
          orders: current.orders.map((entry) =>
            entry.id === id ? { ...entry, assignee: assignee || undefined } : entry
          ),
        },
        "assign",
        "Orders",
        `${order.ref} assigned to ${assignee || "Unassigned"}`
      )
      apply(() => next)
    }

    const addOrderNote = (id: string, note: string) => {
      const current = stateRef.current
      const order = current.orders.find((entry) => entry.id === id)
      if (!order) fail("Enquiry not found.")
      if (!note.trim()) fail("Enter a follow-up note.")
      const entry = {
        id: uid(),
        at: now(),
        by: sessionRef.current?.name ?? "Staff",
        note: note.trim(),
      }
      const next = finish(
        {
          ...current,
          orders: current.orders.map((o) =>
            o.id === id ? { ...o, followUps: [entry, ...(o.followUps ?? [])] } : o
          ),
        },
        "note",
        "Orders",
        `Follow-up note added to ${order.ref}`
      )
      apply(() => next)
    }

    const markOrderConverted = (id: string, saleId: string) => {
      const current = stateRef.current
      const order = current.orders.find((entry) => entry.id === id)
      if (!order) return
      const next = finish(
        {
          ...current,
          orders: current.orders.map((o) =>
            o.id === id
              ? { ...o, status: "confirmed" as const, convertedSaleId: saleId }
              : o
          ),
        },
        "convert",
        "Orders",
        `${order.ref} converted to sale`
      )
      apply(() => next)
    }

    const toggleTask = (id: string) => {
      apply((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === id
            ? ({
                ...task,
                done: !task.done,
              } as DailyTask)
            : task
        ),
      }))
    }

    const addTask = (title: string, description: string) => {
      const current = stateRef.current
      if (!title.trim()) fail("Enter a task title.")
      apply(() => ({
        ...current,
        tasks: [
          ...current.tasks,
          { id: uid(), title: title.trim(), description, done: false },
        ],
      }))
    }

    const submitDailyReport = (notes?: string) => {
      const current = stateRef.current
      const done = current.tasks.filter((task) => task.done).length
      const report = {
        id: uid(),
        date: todayISO(),
        submittedBy: sessionRef.current?.name ?? "Staff",
        role: sessionRef.current?.role ?? ("attendant" as Role),
        tasksDone: done,
        tasksTotal: current.tasks.length,
        notes: notes?.trim() || undefined,
        submittedAt: now(),
      }
      const next = finish(
        {
          ...current,
          dailyReports: [report, ...(current.dailyReports ?? [])],
        },
        "submit",
        "Daily Report",
        `Daily report submitted — ${done}/${current.tasks.length} tasks complete`,
        {
          payload: {
            kind: "daily_report",
            date: report.date,
            tasksDone: done,
          },
        }
      )
      apply(() => next)
    }

    const updateSettings = (patch: Partial<Settings>) => {
      const mergedSettings = { ...stateRef.current.settings, ...patch }
      apply((current) => ({ ...current, settings: mergedSettings }))
      if (
        isSupabaseConfigured &&
        onlineRef.current &&
        sessionRef.current?.mode === "supabase"
      ) {
        database
          .from("farm_settings")
          .update({
            farm_name: mergedSettings.farmName,
            tagline: mergedSettings.tagline,
            phone: mergedSettings.phone,
            whatsapp_number: mergedSettings.whatsapp,
            email: mergedSettings.email,
            address: mergedSettings.address,
            city: mergedSettings.city,
            state: mergedSettings.state,
            rc_number: mergedSettings.rcNumber ?? "RC 1445968",
            show_rc_number: mergedSettings.showRcNumber ?? true,
            show_prices: mergedSettings.showPrices,
            public_eggs_status: mergedSettings.publicEggsStatus ?? null,
            public_birds_status: mergedSettings.publicBirdsStatus ?? null,
            public_availability_note: mergedSettings.publicAvailabilityNote ?? null,
            updated_at: now(),
          })
          .eq("id", 1)
          .then(() => undefined, () => undefined)
      }
    }

    const addHouse = (
      name: string,
      capacity: number,
      useType?: string,
      locationDescription?: string,
      notes?: string
    ): House => {
      const current = stateRef.current
      if (!name.trim()) fail("Enter a house name.")
      const house: House = {
        id: uid(),
        name: name.trim(),
        code: name.trim().toUpperCase().replace(/\s+/g, "-"),
        capacity: Math.max(0, capacity || 0),
        active: true,
        useType: useType?.trim() || undefined,
        locationDescription: locationDescription?.trim() || undefined,
        notes: notes?.trim() || undefined,
      }
      const next = finish(
        { ...current, houses: [...current.houses, house] },
        "record",
        "Settings",
        `${house.name} added`
      )
      apply(() => next)
      return house
    }

    const updateHouse = (id: string, patch: Partial<House>) => {
      const current = stateRef.current
      const house = current.houses.find((h) => h.id === id)
      if (!house) fail("House not found.")
      if (patch.name !== undefined && !patch.name.trim()) fail("Enter a house name.")
      if (patch.active === false && houseLiveBirds(current, id) > 0) {
        fail(
          `${house.name} still holds ${houseLiveBirds(current, id)} live birds. Transfer or close active batches first.`
        )
      }
      const merged: House = { ...house, ...patch }
      if (patch.name !== undefined) {
        merged.name = merged.name.trim()
        if (patch.code === undefined) {
          merged.code = merged.name.toUpperCase().replace(/\s+/g, "-")
        }
      }
      if (patch.useType !== undefined) merged.useType = patch.useType.trim() || undefined
      if (patch.locationDescription !== undefined)
        merged.locationDescription = patch.locationDescription.trim() || undefined
      if (patch.notes !== undefined) merged.notes = patch.notes.trim() || undefined
      if (patch.capacity !== undefined) merged.capacity = Math.max(0, patch.capacity || 0)
      const next = finish(
        {
          ...current,
          houses: current.houses.map((h) => (h.id === id ? merged : h)),
        },
        "update",
        "Settings",
        `${merged.name} updated`
      )
      apply(() => next)
    }

    const toggleHouseActive = (id: string) => {
      const current = stateRef.current
      const house = current.houses.find((h) => h.id === id)
      if (!house) fail("House not found.")
      updateHouse(id, { active: !house.active })
    }

    const addEggUnit = (input: Omit<EggUnit, "id" | "active">): EggUnit => {
      const current = stateRef.current
      if (!input.name.trim()) fail("Enter a unit name.")
      if (!input.eggsPerUnit || input.eggsPerUnit <= 0)
        fail("Eggs per unit must be greater than zero.")
      const unit: EggUnit = { id: uid(), active: true, ...input, name: input.name.trim() }
      const next = finish(
        { ...current, eggUnits: [...current.eggUnits, unit] },
        "record",
        "Settings",
        `${unit.name} configured with ${unit.eggsPerUnit} eggs per unit`
      )
      apply(() => next)
      return unit
    }

    const updateEggUnit = (unitId: string, patch: Partial<Omit<EggUnit, "id">>) => {
      const current = stateRef.current
      const unit = current.eggUnits.find((entry) => entry.id === unitId)
      if (!unit) fail("Egg unit not found.")
      if (patch.name !== undefined && !patch.name.trim()) fail("Unit name cannot be empty.")
      if (patch.eggsPerUnit !== undefined && patch.eggsPerUnit <= 0)
        fail("Eggs per unit must be greater than zero.")
      if (patch.price !== undefined && patch.price < 0) fail("Price cannot be negative.")
      const next = finish(
        {
          ...current,
          eggUnits: current.eggUnits.map((entry) =>
            entry.id === unitId
              ? { ...entry, ...patch, name: patch.name?.trim() ?? entry.name }
              : entry
          ),
        },
        "update",
        "Settings",
        `Egg unit ${unit.name} updated`
      )
      apply(() => next)
    }

    const syncNow = () => {
      if (!onlineRef.current) return
      const current = stateRef.current
      const liveUser = sessionRef.current
      const pending = current.syncQueue.filter(
        (item) => item.status === "pending" || item.status === "failed"
      )
      if (pending.length > 0) {
        setSyncing(true)
        const seenKeys = new Set(
          current.syncQueue
            .filter((item) => item.status === "synced")
            .map((item) => item.idempotencyKey)
        )
        const batchDateModuleCount = new Map<string, number>()
        const syncedTimestamp = now()
        let syncedCount = 0
        let conflictCount = 0

        const updatedQueue = current.syncQueue.map((item) => {
          if (item.status !== "pending" && item.status !== "failed") return item
          if (seenKeys.has(item.idempotencyKey)) {
            return {
              ...item,
              status: "synced" as const,
              syncedAt: syncedTimestamp,
            }
          }
          seenKeys.add(item.idempotencyKey)

          const payload = item.payload
          if (
            payload &&
            typeof payload.batchId === "string" &&
            typeof payload.date === "string"
          ) {
            const sig = `${item.module}:${payload.batchId}:${payload.date}`
            const count = (batchDateModuleCount.get(sig) ?? 0) + 1
            batchDateModuleCount.set(sig, count)
            if (count > 1) {
              conflictCount += 1
              return {
                ...item,
                status: "conflict_review" as const,
                conflictReason: `Potential duplicate ${item.module} entry for the same batch and date (${payload.date}). Manager review required.`,
              }
            }
          }

          syncedCount += 1
          return {
            ...item,
            status: "synced" as const,
            syncedAt: syncedTimestamp,
            errorMessage: undefined,
          }
        })

        const next = finish(
          {
            ...current,
            syncQueue: updatedQueue,
          },
          "sync",
          "System",
          conflictCount > 0
            ? `${syncedCount} record(s) synced; ${conflictCount} flagged for conflict review`
            : `${syncedCount} queued record(s) synchronised`
        )
        apply(() => next)
        setSyncing(false)
      }
      if (liveUser?.mode === "supabase" && liveUser.userId) {
        hydrateFromSupabase(liveUser.userId).catch(() => undefined)
      }
    }

    const retrySyncItem = (id: string) => {
      if (!onlineRef.current) fail("Cannot retry while offline.")
      const current = stateRef.current
      const item = current.syncQueue.find((q) => q.id === id)
      if (!item) return
      const next = finish(
        {
          ...current,
          syncQueue: current.syncQueue.map((q) =>
            q.id === id
              ? { ...q, status: "synced" as const, syncedAt: now(), errorMessage: undefined }
              : q
          ),
        },
        "sync",
        "System",
        `Retried and synced: ${item.summary}`
      )
      apply(() => next)
    }

    const resolveSyncConflict = (
      id: string,
      resolution: "apply" | "discard",
      note?: string
    ) => {
      const current = stateRef.current
      const item = current.syncQueue.find((q) => q.id === id)
      if (!item) return
      const nextQueue =
        resolution === "discard"
          ? current.syncQueue.filter((q) => q.id !== id)
          : current.syncQueue.map((q) =>
              q.id === id
                ? {
                    ...q,
                    status: "synced" as const,
                    syncedAt: now(),
                    conflictReason: undefined,
                  }
                : q
            )
      const next = finish(
        { ...current, syncQueue: nextQueue },
        "resolve",
        "System",
        `Conflict ${resolution === "apply" ? "approved & synced" : "discarded"}: ${item.summary}${note ? ` (${note})` : ""}`
      )
      apply(() => next)
    }

    const clearSyncedItems = () => {
      apply((current) => ({
        ...current,
        syncQueue: current.syncQueue.filter((item) => item.status !== "synced"),
      }))
    }

    const resetDemo = () => {
      if (sessionRef.current?.mode === "supabase" && sessionRef.current.role !== "owner")
        fail("Only the farm owner can reset the workspace.")
      const next = JSON.parse(JSON.stringify(initialState)) as FarmState
      try {
        window.localStorage.removeItem(STORAGE_KEY)
        window.localStorage.removeItem("vickem-state-v3")
      } catch {
        /* ignore storage errors */
      }
      writeOfflineQueue([]).catch(() => undefined)
      writeWorkspaceState(next).catch(() => undefined)
      stateRef.current = next
      setState(next)
      if (
        isSupabaseConfigured &&
        onlineRef.current &&
        sessionRef.current?.mode === "supabase" &&
        sessionRef.current.userId
      ) {
        const stamp = now()
        database
          .from("farm_workspace_state")
          .upsert({
            id: 1,
            state: next,
            updated_at: stamp,
            updated_by: sessionRef.current.userId,
          })
          .then(
            ({ error }) => {
              if (!error) cloudUpdatedAtRef.current = stamp
            },
            () => undefined
          )
      }
    }

    return {
      login,
      signInWithEmail,
      signUpWithEmail,
      resetPassword,
      changePassword,
      logout,
      addBatch,
      transferBirds,
      adjustBatchQty,
      recordMortality,
      recordEggProduction,
      adjustEggStock,
      purchaseFeed,
      issueFeed,
      updateFeedProduct,
      addHealthRecord,
      addVaccination,
      completeVaccination,
      addInventoryItem,
      updateInventoryItem,
      adjustInventory,
      addCustomer,
      addSupplier,
      recordSupplierPayment,
      addEmployee,
      updateEmployee,
      listStaffAccounts,
      createStaffAccount,
      updateStaffRole,
      setStaffAccountActive,
      recordSale,
      recordPayment,
      confirmPayment,
      confirmSaleInitialPayment,
      voidSale,
      addExpense,
      addEnquiry,
      setOrderStatus,
      assignOrder,
      addOrderNote,
      markOrderConverted,
      toggleTask,
      addTask,
      submitDailyReport,
      updateSettings,
      addHouse,
      updateHouse,
      toggleHouseActive,
      addEggUnit,
      updateEggUnit,
      syncNow,
      retrySyncItem,
      resolveSyncConflict,
      clearSyncedItems,
      setSimulatedOffline,
      resetDemo,
    }
  }, [apply, finish, hydrateFromSupabase])

  const value = React.useMemo<FarmContextValue>(
    () => ({
      state,
      session,
      ready,
      online,
      simulatedOffline,
      syncing,
      cloudStatus: !online ? "offline" : cloudStatus,
      supabaseConfigured: isSupabaseConfigured,
      actions,
    }),
    [state, session, ready, online, simulatedOffline, syncing, cloudStatus, actions]
  )

  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>
}

export function useFarm(): FarmContextValue {
  const context = React.useContext(FarmContext)
  if (!context) throw new Error("useFarm must be used inside <FarmProvider>")
  return context
}
