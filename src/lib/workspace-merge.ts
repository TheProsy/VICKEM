import { initialState } from "./seed"
import type { ActivityLog, FarmState, Order } from "./types"

export type WorkspaceMergePreference = "cloud" | "local"

const serialise = (value: unknown): string => JSON.stringify(value)

function asList<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

function mergeById<T extends { id: string }>(
  local: T[],
  cloud: T[],
  prefer: WorkspaceMergePreference
): T[] {
  const base = prefer === "cloud" ? cloud : local
  const extra = prefer === "cloud" ? local : cloud
  const seen = new Set(base.map((entry) => entry.id))
  return [...base, ...extra.filter((entry) => !seen.has(entry.id))]
}

function mergeOrders(
  local: Order[],
  cloud: Order[],
  prefer: WorkspaceMergePreference
): Order[] {
  const base = prefer === "cloud" ? cloud : local
  const extra = prefer === "cloud" ? local : cloud
  const seen = new Set<string>()
  const result: Order[] = []
  for (const entry of [...base, ...extra]) {
    const key = entry.ref || entry.id
    if (seen.has(key)) continue
    seen.add(key)
    result.push(entry)
  }
  return result
}

function mergeCollection<T extends { id: string }>(
  key: keyof FarmState,
  local: unknown,
  cloud: unknown,
  prefer: WorkspaceMergePreference
): T[] {
  const localList = asList<T>(local)
  const cloudList = asList<T>(cloud)
  const seedList = asList<T>(initialState[key])
  const localPristine = serialise(localList) === serialise(seedList)
  const cloudPristine = serialise(cloudList) === serialise(seedList)
  if (localPristine) return cloudList
  if (cloudPristine) return localList
  return mergeById(localList, cloudList, prefer)
}

function mergeSettings(local: unknown, cloud: unknown): FarmState["settings"] {
  const localSettings = {
    ...initialState.settings,
    ...((local ?? {}) as Partial<FarmState["settings"]>),
  }
  const cloudSettings = {
    ...initialState.settings,
    ...((cloud ?? {}) as Partial<FarmState["settings"]>),
  }
  const localPristine =
    serialise(localSettings) === serialise(initialState.settings)
  const cloudPristine =
    serialise(cloudSettings) === serialise(initialState.settings)
  if (cloudPristine && !localPristine) return localSettings
  return cloudSettings
}

/**
 * Updates workspaces saved before the farm's contact details changed, so old
 * receipts and enquiries do not keep showing the previous address or the
 * number that is now reserved for WhatsApp.
 */
export function migrateLegacyContactDetails(state: FarmState): FarmState {
  const settings = state.settings
  const phone = settings.phone === "07067477972" ? "08034082626" : settings.phone
  const address =
    settings.address === "Ajaokuta Road"
      ? "Golden Quarry Road, Elaite"
      : settings.address
  const city = settings.city === "Lokoja" ? "Ajaokuta LGA" : settings.city
  if (phone === settings.phone && address === settings.address && city === settings.city) {
    return state
  }
  return {
    ...state,
    settings: { ...settings, phone, address, city },
  }
}

/**
 * Combines the records held on this device with the shared cloud copy without
 * dropping either side. Duplicate ids keep one record (the cloud copy by
 * default, since it is the shared source other devices already rely on) and
 * every record that exists on only one side is kept and stays available.
 */
export function mergeWorkspaceStates(
  local: FarmState,
  cloud: FarmState,
  prefer: WorkspaceMergePreference = "cloud"
): FarmState {
  const orders =
    serialise(asList<Order>(local.orders)) === serialise(asList<Order>(initialState.orders))
      ? asList<Order>(cloud.orders)
      : serialise(asList<Order>(cloud.orders)) ===
          serialise(asList<Order>(initialState.orders))
        ? asList<Order>(local.orders)
        : mergeOrders(asList<Order>(local.orders), asList<Order>(cloud.orders), prefer)

  const activity = mergeCollection<ActivityLog>(
    "activity",
    local.activity,
    cloud.activity,
    prefer
  )
    .slice()
    .sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0))
    .slice(0, 300)

  return {
    settings: mergeSettings(local.settings, cloud.settings),
    houses: mergeCollection("houses", local.houses, cloud.houses, prefer),
    batches: mergeCollection("batches", local.batches, cloud.batches, prefer),
    flockMovements: mergeCollection(
      "flockMovements",
      local.flockMovements,
      cloud.flockMovements,
      prefer
    ),
    mortality: mergeCollection("mortality", local.mortality, cloud.mortality, prefer),
    eggProduction: mergeCollection(
      "eggProduction",
      local.eggProduction,
      cloud.eggProduction,
      prefer
    ),
    eggAdjustments: mergeCollection(
      "eggAdjustments",
      local.eggAdjustments,
      cloud.eggAdjustments,
      prefer
    ),
    eggUnits: mergeCollection("eggUnits", local.eggUnits, cloud.eggUnits, prefer),
    feedProducts: mergeCollection(
      "feedProducts",
      local.feedProducts,
      cloud.feedProducts,
      prefer
    ),
    feedPurchases: mergeCollection(
      "feedPurchases",
      local.feedPurchases,
      cloud.feedPurchases,
      prefer
    ),
    feedIssues: mergeCollection("feedIssues", local.feedIssues, cloud.feedIssues, prefer),
    healthRecords: mergeCollection(
      "healthRecords",
      local.healthRecords,
      cloud.healthRecords,
      prefer
    ),
    vaccinations: mergeCollection(
      "vaccinations",
      local.vaccinations,
      cloud.vaccinations,
      prefer
    ),
    inventoryItems: mergeCollection(
      "inventoryItems",
      local.inventoryItems,
      cloud.inventoryItems,
      prefer
    ),
    inventoryMovements: mergeCollection(
      "inventoryMovements",
      local.inventoryMovements,
      cloud.inventoryMovements,
      prefer
    ),
    customers: mergeCollection("customers", local.customers, cloud.customers, prefer),
    suppliers: mergeCollection("suppliers", local.suppliers, cloud.suppliers, prefer),
    sales: mergeCollection("sales", local.sales, cloud.sales, prefer),
    payments: mergeCollection("payments", local.payments, cloud.payments, prefer),
    supplierPayments: mergeCollection(
      "supplierPayments",
      local.supplierPayments,
      cloud.supplierPayments,
      prefer
    ),
    expenses: mergeCollection("expenses", local.expenses, cloud.expenses, prefer),
    purchases: mergeCollection("purchases", local.purchases, cloud.purchases, prefer),
    orders,
    employees: mergeCollection("employees", local.employees, cloud.employees, prefer),
    tasks: mergeCollection("tasks", local.tasks, cloud.tasks, prefer),
    dailyReports: mergeCollection(
      "dailyReports",
      local.dailyReports,
      cloud.dailyReports,
      prefer
    ),
    activity,
    syncQueue: mergeById(
      asList(local.syncQueue),
      asList(cloud.syncQueue),
      "local"
    ),
  }
}
