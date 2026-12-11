import { test } from "node:test"
import assert from "node:assert/strict"
import { initialState } from "../lib/seed"
import {
  migrateLegacyContactDetails,
  mergeWorkspaceStates,
} from "../lib/workspace-merge"
import type { Expense, FarmState, Order, Sale } from "../lib/types"

function clone(state: FarmState): FarmState {
  return JSON.parse(JSON.stringify(state)) as FarmState
}

function withExpense(state: FarmState, id: string, amount: number): FarmState {
  const next = clone(state)
  const expense: Expense = {
    id,
    ref: `EXP-${id}`,
    date: "2026-12-10",
    category: "other",
    description: `Expense ${id}`,
    amount,
    method: "cash",
    payee: "Test",
    notes: "",
    recordedBy: "Test",
  }
  next.expenses = [expense, ...next.expenses]
  next.activity = [
    {
      id: `act-${id}`,
      at: "2026-12-10T10:00:00.000Z",
      actor: "Test",
      role: "owner",
      action: "record",
      module: "Expenses",
      details: `Expense ${id}`,
    },
    ...next.activity,
  ]
  return next
}

function withSale(state: FarmState, id: string, total: number): FarmState {
  const next = clone(state)
  const sale: Sale = {
    id,
    number: `VF-${id}`,
    date: "2026-12-10",
    customerId: "customer-1",
    customerName: "Test Customer",
    customerPhone: "08000000000",
    items: [],
    subtotal: total,
    discount: 0,
    total,
    amountPaidAtSale: total,
    initialPaymentStatus: "confirmed",
    method: "cash",
    status: "completed",
    notes: "",
    recordedBy: "Test",
    idempotencyKey: id,
  }
  next.sales = [sale, ...next.sales]
  return next
}

function withOrder(state: FarmState, ref: string, name: string): FarmState {
  const next = clone(state)
  const order: Order = {
    id: `cloud-row-${ref}`,
    ref,
    name,
    phone: "08000000000",
    email: "",
    product: "Fresh Eggs",
    quantity: 1,
    unit: "crate",
    preference: "pickup",
    message: "",
    status: "new",
    createdAt: "2026-12-10T09:00:00.000Z",
  }
  next.orders = [order, ...next.orders]
  return next
}

test("A fresh device adopts the shared cloud records without wiping them", () => {
  const phone = clone(initialState)
  const desktop = withExpense(withSale(initialState, "sale-1", 170800), "exp-1", 1500000)
  desktop.settings.phone = "08012345678"

  const merged = mergeWorkspaceStates(phone, desktop, "cloud")

  assert.equal(merged.sales.length, 1)
  assert.equal(merged.expenses.length, 1)
  assert.equal(merged.expenses[0].amount, 1500000)
  assert.equal(merged.settings.phone, "08012345678")
  assert.equal(merged.activity.length, 1)
})

test("A device holding records keeps them when the cloud copy is still empty", () => {
  const desktop = withExpense(withSale(initialState, "sale-1", 170800), "exp-1", 1500000)
  desktop.settings.phone = "08012345678"
  const emptyCloud = clone(initialState)

  const merged = mergeWorkspaceStates(desktop, emptyCloud, "cloud")

  assert.equal(merged.sales.length, 1)
  assert.equal(merged.expenses.length, 1)
  assert.equal(merged.settings.phone, "08012345678")
})

test("Records created on different devices are combined without loss", () => {
  const desktop = withExpense(initialState, "exp-desktop", 1500000)
  const phone = withSale(initialState, "sale-phone", 170800)

  const onPhone = mergeWorkspaceStates(phone, desktop, "cloud")
  assert.equal(onPhone.expenses.length, 1)
  assert.equal(onPhone.sales.length, 1)

  const onDesktop = mergeWorkspaceStates(desktop, phone, "cloud")
  assert.equal(onDesktop.expenses.length, 1)
  assert.equal(onDesktop.sales.length, 1)
})

test("The same record synced twice is not duplicated", () => {
  const desktop = withSale(initialState, "sale-1", 170800)
  const cloud = clone(desktop)

  const merged = mergeWorkspaceStates(desktop, cloud, "cloud")
  assert.equal(merged.sales.length, 1)
})

test("Website enquiries from the cloud replace local copies with the same reference", () => {
  const local = withOrder(initialState, "ORD-1", "Walk-in Enquiry")
  const cloud = withOrder(clone(initialState), "ORD-1", "Walk-in Enquiry")

  const merged = mergeWorkspaceStates(local, cloud, "cloud")

  assert.equal(merged.orders.length, 1)
  assert.equal(merged.orders[0].name, "Walk-in Enquiry")
})

test("Custom settings on one device survive an untouched cloud copy", () => {
  const desktop = clone(initialState)
  desktop.settings.farmName = "VICKEM Ajaokuta Farm"
  desktop.settings.showPrices = true
  const phone = clone(initialState)

  const result = mergeWorkspaceStates(phone, desktop, "cloud")
  assert.equal(result.settings.showPrices, true)
  assert.equal(result.settings.farmName, "VICKEM Ajaokuta Farm")
})

test("Legacy contact details migrate to the current call, WhatsApp and address split", () => {
  const legacy = clone(initialState)
  legacy.settings.phone = "07067477972"
  legacy.settings.address = "Ajaokuta Road"
  legacy.settings.city = "Lokoja"

  const migrated = migrateLegacyContactDetails(legacy)

  assert.equal(migrated.settings.phone, "08034082626")
  assert.equal(migrated.settings.address, "Golden Quarry Road, Elaite")
  assert.equal(migrated.settings.city, "Ajaokuta LGA")
  assert.equal(migrated.settings.whatsapp, "2347067477972")

  const custom = clone(initialState)
  custom.settings.phone = "08111111111"
  assert.equal(migrateLegacyContactDetails(custom).settings.phone, "08111111111")
})
