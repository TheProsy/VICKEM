import test from "node:test"
import assert from "node:assert/strict"
import { initialState } from "../lib/seed.ts"
import {
  batchDeaths,
  batchLive,
  batchPerformanceSummary,
  eggGood,
  eggStock,
  feedSeries,
  feedStockKg,
  houseLiveBirds,
  purchaseBalance,
  purchasePaid,
  saleBalance,
  salePaid,
  salePaymentStatusLabel,
  salePendingAmount,
  supplierStats,
  totalBirds,
  unusualMortalityBatches,
} from "../lib/selectors.ts"
import { readWorkspaceState, writeWorkspaceState } from "../lib/offline-db.ts"
import { can } from "../lib/permissions.ts"
import { buildCsv } from "../lib/export.ts"
import type { FarmState } from "../lib/types.ts"

function createFixtureState(): FarmState {
  const base = JSON.parse(JSON.stringify(initialState)) as FarmState
  base.houses = [
    { id: "house-a", name: "House A", code: "HOUSE-A", capacity: 400, active: true },
    { id: "house-b", name: "House B", code: "HOUSE-B", capacity: 300, active: true },
    { id: "house-c", name: "House C", code: "HOUSE-C", capacity: 200, active: true },
    { id: "house-d", name: "House D", code: "HOUSE-D", capacity: 250, active: true },
  ]
  base.batches = [
    {
      id: "batch-1",
      code: "BATCH-VIC-001",
      name: "Layer Batch 001",
      type: "layer",
      breed: "Isa Brown",
      houseId: "house-a",
      initialQty: 350,
      arrivalDate: "2026-08-01",
      ageAtArrivalDays: 1,
      purchaseCost: 450,
      status: "laying",
    },
    {
      id: "batch-2",
      code: "BATCH-VIC-002",
      name: "Broiler Batch 001",
      type: "broiler",
      breed: "Cobb 500",
      houseId: "house-b",
      initialQty: 200,
      arrivalDate: "2026-11-01",
      ageAtArrivalDays: 1,
      purchaseCost: 500,
      status: "growing",
    },
    {
      id: "batch-3",
      code: "BATCH-VIC-003",
      name: "Noiler Batch 001",
      type: "noiler",
      breed: "Noiler",
      houseId: "house-c",
      initialQty: 150,
      arrivalDate: "2026-10-15",
      ageAtArrivalDays: 1,
      purchaseCost: 350,
      status: "growing",
    },
  ]
  base.flockMovements = [
    { id: "fm-1", date: "2026-08-01", at: "2026-08-01T08:00:00Z", batchId: "batch-1", houseId: "house-a", type: "opening", qty: 350, reason: "Batch arrival", actor: "Owner" },
    { id: "fm-2", date: "2026-11-01", at: "2026-11-01T08:00:00Z", batchId: "batch-2", houseId: "house-b", type: "opening", qty: 200, reason: "Batch arrival", actor: "Owner" },
    { id: "fm-3", date: "2026-10-15", at: "2026-10-15T08:00:00Z", batchId: "batch-3", houseId: "house-c", type: "opening", qty: 150, reason: "Batch arrival", actor: "Owner" },
    { id: "fm-4", date: "2026-12-03", at: "2026-12-03T08:00:00Z", batchId: "batch-1", houseId: "house-a", type: "mortality", qty: -5, reason: "Unknown", actor: "Staff" },
    { id: "fm-5", date: "2026-12-04", at: "2026-12-04T12:00:00Z", batchId: "batch-2", houseId: "house-b", type: "sale", qty: -20, reason: "Sale", actor: "Sales" },
  ]
  base.mortality = [
    { id: "mort-1", date: "2026-12-03", batchId: "batch-1", qty: 5, reason: "Unknown", observations: "", reportedBy: "Staff" },
  ]
  base.feedProducts = [
    { id: "feed-layer", name: "Layer Mash", bagSizeKg: 25, openingKg: 0, minKg: 150 },
  ]
  base.feedPurchases = [
    { id: "fp-1", date: "2026-12-01", productId: "feed-layer", bags: 20, qtyKg: 500, costPerBag: 9500, supplierId: "sup-1", paid: true, notes: "" },
  ]
  base.feedIssues = [
    { id: "fi-1", date: "2026-12-03", productId: "feed-layer", qtyKg: 125, batchId: "batch-1", houseId: "house-a", reason: "Daily feeding", issuedBy: "Staff" },
  ]
  base.suppliers = [
    { id: "sup-1", name: "Feed Supplier", phone: "07000000001", address: "Lokoja", products: "Layer mash", notes: "" },
  ]
  return base
}

test("PRD §2.1: Seed farm starts clean with VICKEM Farms Ltd business settings and no demo records", () => {
  assert.equal(initialState.settings.farmName, "VICKEM Farms Ltd")
  assert.equal(initialState.settings.rcNumber, "RC 1445968")
  assert.equal(initialState.settings.email, "vickemcom@gmail.com")
  assert.equal(initialState.settings.phone, "08034082626")
  assert.equal(initialState.settings.address, "Golden Quarry Road, Elaite")
  assert.equal(initialState.settings.city, "Ajaokuta LGA")
  assert.equal(initialState.settings.state, "Kogi State")
  assert.equal(initialState.batches.length, 0)
  assert.equal(initialState.sales.length, 0)
  assert.equal(initialState.customers.length, 0)
  assert.equal(initialState.expenses.length, 0)
})

test("PRD §10.9 & §19.1: Flock live counts reconcile with movements and transfers preserve farm total", () => {
  const state = createFixtureState()
  assert.equal(batchLive(state, "batch-1"), 345)
  assert.equal(batchLive(state, "batch-2"), 180)
  assert.equal(batchLive(state, "batch-3"), 150)
  const beforeTotal = totalBirds(state)
  assert.equal(beforeTotal, 675)

  state.batches.push({
    id: "batch-1-t",
    code: "BATCH-VIC-001-T1",
    name: "Layer Batch 001 (House D)",
    type: "layer",
    breed: "Isa Brown",
    houseId: "house-d",
    initialQty: 0,
    arrivalDate: state.batches[0].arrivalDate,
    ageAtArrivalDays: 1,
    purchaseCost: 450,
    status: "laying",
  })
  state.flockMovements.unshift(
    {
      id: "fm-t1",
      date: "2026-12-05",
      at: "2026-12-05T10:00:00Z",
      batchId: "batch-1",
      houseId: "house-a",
      toHouseId: "house-d",
      type: "transfer_out",
      qty: -50,
      reason: "House rotation",
      actor: "Owner",
    },
    {
      id: "fm-t2",
      date: "2026-12-05",
      at: "2026-12-05T10:00:00Z",
      batchId: "batch-1-t",
      houseId: "house-d",
      type: "opening",
      qty: 0,
      reason: "Split batch",
      actor: "Owner",
    },
    {
      id: "fm-t3",
      date: "2026-12-05",
      at: "2026-12-05T10:00:00Z",
      batchId: "batch-1-t",
      houseId: "house-d",
      type: "transfer_in",
      qty: 50,
      reason: "House rotation",
      actor: "Owner",
    }
  )

  assert.equal(batchLive(state, "batch-1"), 295)
  assert.equal(batchLive(state, "batch-1-t"), 50)
  assert.equal(houseLiveBirds(state, "house-a"), 295)
  assert.equal(houseLiveBirds(state, "house-d"), 50)
  assert.equal(totalBirds(state), beforeTotal)
})

test("PRD §9.4 & §19.1: Egg production increases stock only by good eggs and crate/tray sales deduct base eggs", () => {
  const state = createFixtureState()
  const baseStock = eggStock(state)

  const newRec = {
    id: "egg-test",
    date: "2026-12-05",
    houseId: "house-a",
    batchId: "batch-1",
    total: 900,
    broken: 20,
    dirty: 10,
    rejected: 5,
    notes: "",
    recordedBy: "Staff",
  }
  assert.equal(eggGood(newRec), 865)
  state.eggProduction.unshift(newRec)
  assert.equal(eggStock(state), baseStock + 865)

  state.sales.unshift({
    id: "sale-test",
    number: "SAL-TEST",
    date: "2026-12-05",
    customerName: "Test Buyer",
    customerPhone: "07000000000",
    items: [
      {
        id: "si-test",
        kind: "egg",
        description: "Fresh eggs — Crate (30 eggs)",
        unit: "crate",
        qty: 2,
        unitPrice: 3300,
        lineTotal: 6600,
        eggsPerUnit: 30,
      },
    ],
    subtotal: 6600,
    discount: 0,
    total: 6600,
    amountPaidAtSale: 6600,
    initialPaymentStatus: "confirmed",
    method: "cash",
    status: "completed",
    notes: "",
    recordedBy: "Sales",
  })

  assert.equal(eggStock(state), baseStock + 865 - 60)
})

test("PRD §9.9 & §19.1: Pending bank transfer is excluded from confirmed paid and sale balance until confirmed", () => {
  const state = createFixtureState()
  const pendingSale = {
    id: "sale-pending",
    number: "SAL-PEND",
    date: "2026-12-05",
    customerName: "Pending Buyer",
    customerPhone: "08011112222",
    items: [
      {
        id: "si-p",
        kind: "egg" as const,
        description: "Fresh eggs — Tray (30 eggs)",
        unit: "tray",
        qty: 2,
        unitPrice: 3500,
        lineTotal: 7000,
        eggsPerUnit: 30,
      },
    ],
    subtotal: 7000,
    discount: 0,
    total: 7000,
    amountPaidAtSale: 7000,
    initialPaymentStatus: "pending" as "pending" | "confirmed",
    method: "bank_transfer" as const,
    status: "completed" as const,
    notes: "",
    recordedBy: "Sales",
  }
  state.sales.unshift(pendingSale)

  assert.equal(salePaid(state, pendingSale), 0)
  assert.equal(salePendingAmount(state, pendingSale), 7000)
  assert.equal(saleBalance(state, pendingSale), 7000)
  assert.equal(salePaymentStatusLabel(state, pendingSale), "Unpaid")

  pendingSale.initialPaymentStatus = "confirmed"
  assert.equal(salePaid(state, pendingSale), 7000)
  assert.equal(salePendingAmount(state, pendingSale), 0)
  assert.equal(saleBalance(state, pendingSale), 0)
  assert.equal(salePaymentStatusLabel(state, pendingSale), "Paid")
})

test("PRD §9.6 & §9.7: Feed bag-to-kg conversion and partial supplier payables reconcile", () => {
  const state = createFixtureState()
  const startLayerKg = feedStockKg(state, "feed-layer")
  assert.equal(startLayerKg, 375)

  const pur = {
    id: "pur-test",
    ref: "PUR-TEST",
    date: "2026-12-05",
    type: "feed" as const,
    description: "10 bags Layer Mash",
    supplierId: "sup-1",
    total: 100000,
    paid: false,
    amountPaid: 40000,
  }
  state.purchases.unshift(pur)
  assert.equal(purchasePaid(state, pur), 40000)
  assert.equal(purchaseBalance(state, pur), 60000)

  state.supplierPayments.push({
    id: "sp-1",
    purchaseId: "pur-test",
    supplierId: "sup-1",
    date: "2026-12-05",
    amount: 25000,
    method: "bank_transfer",
    reference: "TRF-100",
    paidBy: "Owner",
  })
  assert.equal(purchasePaid(state, pur), 65000)
  assert.equal(purchaseBalance(state, pur), 35000)
  assert.equal(supplierStats(state, "sup-1").unpaid, 35000)
})

test("PRD §11 & §19.1: Role restrictions let attendants sell eggs but not manage finances or settings", () => {
  assert.equal(can("attendant", "eggs.record"), true)
  assert.equal(can("attendant", "eggs.sell"), true)
  assert.equal(can("attendant", "mortality.record"), true)
  assert.equal(can("attendant", "reports.finance"), false)
  assert.equal(can("attendant", "sales.record"), false)
  assert.equal(can("attendant", "sales.admin"), false)
  assert.equal(can("attendant", "settings.manage"), false)
  assert.equal(can("sales", "sales.record"), true)
  assert.equal(can("sales", "suppliers.manage"), false)
  assert.equal(can("owner", "settings.manage"), true)
})

test("PRD §9.12 & §14.1: Unusual mortality alert threshold and CSV export include farm metadata", () => {
  const state = createFixtureState()
  state.settings.mortalityAlertPct = 1
  const flagged = unusualMortalityBatches(state)
  assert.equal(flagged.some((f) => f.batch.id === "batch-1"), true)
  assert.equal(batchDeaths(state, "batch-1"), 5)

  const csv = buildCsv(
    ["Batch", "Live"],
    [["Layer Batch 001", 345]],
    {
      farmName: "VICKEM Farms Ltd (Golden Quarry Road, Elaite, Ajaokuta LGA)",
      reportTitle: "Flock summary",
      dateRange: "2026-12-01 to 2026-12-05",
      formula: "Opening - Deaths - Sales",
    }
  )
  assert.ok(csv.includes("VICKEM Farms Ltd (Golden Quarry Road, Elaite, Ajaokuta LGA)"))
  assert.ok(csv.includes("Flock summary"))
  assert.ok(csv.includes("2026-12-01 to 2026-12-05"))
  assert.ok(csv.includes("Layer Batch 001,345"))
})

test("Analytics & Offline Store: Batch performance summary, feed series and IndexedDB fallback", async () => {
  const state = createFixtureState()
  const today = new Date().toISOString().slice(0, 10)
  state.eggProduction.push({
    id: "egg-today",
    date: today,
    houseId: "house-a",
    batchId: "batch-1",
    total: 300,
    broken: 5,
    dirty: 0,
    rejected: 0,
    notes: "",
    recordedBy: "Attendant",
  })
  state.feedIssues.push({
    id: "fi-today",
    date: today,
    productId: "feed-layer",
    batchId: "batch-1",
    houseId: "house-a",
    qtyKg: 50,
    reason: "Routine feeding",
    issuedBy: "Attendant",
  })

  const perf = batchPerformanceSummary(state)
  const layerRow = perf.find((p) => p.batch.id === "batch-1")
  assert.ok(layerRow)
  assert.equal(layerRow.liveBirds, 345)
  assert.equal(layerRow.feedIssuedKg, 175)
  assert.ok(layerRow.layRatePct > 80)

  const trend = feedSeries(state, 7)
  assert.equal(trend.length, 7)
  assert.equal(trend[trend.length - 1]?.kg, 50)

  await writeWorkspaceState(state)
  const restored = await readWorkspaceState()
  assert.equal(restored?.batches.length, state.batches.length)
})
