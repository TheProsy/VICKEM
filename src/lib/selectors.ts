import type {
  Batch,
  EggRecord,
  FarmState,
  PoultryType,
  Sale,
  SaleItem,
} from "./types"
import { addDays, todayISO } from "./format"

export function eggGood(record: EggRecord): number {
  return Math.max(0, record.total - record.broken - record.dirty - record.rejected)
}

export function batchLive(state: FarmState, batchId: string): number {
  const batch = state.batches.find((item) => item.id === batchId)
  if (!batch) return 0
  const movements = (state.flockMovements ?? []).filter(
    (entry) => entry.batchId === batchId
  )
  if (movements.some((entry) => entry.type === "opening")) {
    const net = movements.reduce((sum, entry) => sum + entry.qty, 0)
    return Math.max(0, net)
  }
  const deaths = state.mortality
    .filter((item) => item.batchId === batchId)
    .reduce((sum, item) => sum + item.qty, 0)
  const sold = state.sales
    .filter((sale) => sale.status === "completed")
    .flatMap((sale) => sale.items)
    .filter((item) => item.kind === "bird" && item.batchId === batchId)
    .reduce((sum, item) => sum + item.qty, 0)
  return Math.max(0, batch.initialQty - deaths - sold)
}

export function houseLiveBirds(state: FarmState, houseId: string): number {
  return state.batches
    .filter(
      (batch) =>
        batch.houseId === houseId &&
        batch.status !== "sold" &&
        batch.status !== "completed" &&
        batch.status !== "archived"
    )
    .reduce((sum, batch) => sum + batchLive(state, batch.id), 0)
}

export function totalBirds(state: FarmState): number {
  return state.batches.reduce((sum, batch) => sum + batchLive(state, batch.id), 0)
}

export function birdsByType(state: FarmState, type: PoultryType): number {
  return state.batches
    .filter((batch) => batch.type === type)
    .reduce((sum, batch) => sum + batchLive(state, batch.id), 0)
}

export function batchDeaths(state: FarmState, batchId: string): number {
  return state.mortality
    .filter((item) => item.batchId === batchId)
    .reduce((sum, item) => sum + item.qty, 0)
}

export function batchMortalityRate(state: FarmState, batch: Batch): number {
  if (!batch.initialQty) return 0
  return Math.round((batchDeaths(state, batch.id) / batch.initialQty) * 1000) / 10
}

export function eggStock(state: FarmState): number {
  const produced = state.eggProduction.reduce((sum, item) => sum + eggGood(item), 0)
  const sold = completedSales(state)
    .flatMap((sale) => sale.items)
    .filter((item) => item.kind === "egg")
    .reduce((sum, item) => sum + item.qty * (item.eggsPerUnit ?? 1), 0)
  const adjusted = state.eggAdjustments.reduce((sum, item) => sum + item.delta, 0)
  return Math.max(0, produced - sold + adjusted)
}

export function completedSales(state: FarmState): Sale[] {
  return state.sales.filter((sale) => sale.status === "completed")
}

export function salePaid(state: FarmState, sale: Sale): number {
  const initialConfirmed =
    sale.initialPaymentStatus === "pending" ? 0 : sale.amountPaidAtSale
  const extra = state.payments
    .filter(
      (payment) => payment.saleId === sale.id && payment.status !== "pending"
    )
    .reduce((sum, payment) => sum + payment.amount, 0)
  return initialConfirmed + extra
}

export function salePendingAmount(state: FarmState, sale: Sale): number {
  if (sale.status === "voided") return 0
  const initialPending =
    sale.initialPaymentStatus === "pending" ? sale.amountPaidAtSale : 0
  const extraPending = state.payments
    .filter(
      (payment) => payment.saleId === sale.id && payment.status === "pending"
    )
    .reduce((sum, payment) => sum + payment.amount, 0)
  return initialPending + extraPending
}

export function salePaymentStatusLabel(
  state: FarmState,
  sale: Sale
): "Voided" | "Paid" | "Partially paid" | "Unpaid" {
  if (sale.status === "voided") return "Voided"
  const paid = salePaid(state, sale)
  if (paid >= sale.total - 0.001) return "Paid"
  if (paid > 0) return "Partially paid"
  return "Unpaid"
}

export function saleBalance(state: FarmState, sale: Sale): number {
  if (sale.status === "voided") return 0
  return Math.max(0, sale.total - salePaid(state, sale))
}

export function feedStockKg(state: FarmState, productId: string): number {
  const product = state.feedProducts.find((item) => item.id === productId)
  if (!product) return 0
  const purchased = state.feedPurchases
    .filter((item) => item.productId === productId)
    .reduce((sum, item) => sum + item.qtyKg, 0)
  const issued = state.feedIssues
    .filter((item) => item.productId === productId)
    .reduce((sum, item) => sum + item.qtyKg, 0)
  return Math.max(0, product.openingKg + purchased - issued)
}

export function totalFeedKg(state: FarmState): number {
  return state.feedProducts.reduce(
    (sum, product) => sum + feedStockKg(state, product.id),
    0
  )
}

export function inventoryStock(state: FarmState, itemId: string): number {
  const item = state.inventoryItems.find((entry) => entry.id === itemId)
  if (!item) return 0
  const movements = state.inventoryMovements
    .filter((entry) => entry.itemId === itemId)
    .reduce((sum, entry) => sum + entry.delta, 0)
  return Math.max(0, item.openingQty + movements)
}

export function lowFeedProducts(state: FarmState) {
  return state.feedProducts.filter(
    (product) =>
      feedStockKg(state, product.id) <=
      Math.max(product.minKg, state.settings.lowFeedKg)
  )
}

export function lowInventoryItems(state: FarmState) {
  return state.inventoryItems.filter(
    (item) => inventoryStock(state, item.id) <= item.minQty
  )
}

export function customerStats(state: FarmState, customerId: string) {
  const sales = completedSales(state).filter(
    (sale) => sale.customerId === customerId
  )
  const totalSpent = sales.reduce((sum, sale) => sum + sale.total, 0)
  const paid = sales.reduce((sum, sale) => sum + salePaid(state, sale), 0)
  const outstanding = sales.reduce(
    (sum, sale) => sum + saleBalance(state, sale),
    0
  )
  return { count: sales.length, totalSpent, paid, outstanding }
}

export function purchasePaid(
  state: FarmState,
  purchase: { id: string; total: number; paid: boolean; amountPaid?: number }
): number {
  const initial =
    purchase.amountPaid !== undefined
      ? purchase.amountPaid
      : purchase.paid
        ? purchase.total
        : 0
  const extra = (state.supplierPayments ?? [])
    .filter((payment) => payment.purchaseId === purchase.id)
    .reduce((sum, payment) => sum + payment.amount, 0)
  return Math.min(purchase.total, initial + extra)
}

export function purchaseBalance(
  state: FarmState,
  purchase: { id: string; total: number; paid: boolean; amountPaid?: number }
): number {
  return Math.max(0, purchase.total - purchasePaid(state, purchase))
}

export function supplierStats(state: FarmState, supplierId: string) {
  const purchases = state.purchases.filter(
    (purchase) => purchase.supplierId === supplierId
  )
  const total = purchases.reduce((sum, purchase) => sum + purchase.total, 0)
  const paid = purchases.reduce(
    (sum, purchase) => sum + purchasePaid(state, purchase),
    0
  )
  const unpaid = Math.max(0, total - paid)
  return { count: purchases.length, total, paid, unpaid }
}

export function revenueBetween(state: FarmState, from: string, to: string) {
  return completedSales(state)
    .filter((sale) => sale.date >= from && sale.date <= to)
    .reduce((sum, sale) => sum + sale.total, 0)
}

export function paymentsBetween(state: FarmState, from: string, to: string) {
  const salePayments = completedSales(state)
    .filter(
      (sale) =>
        sale.date >= from &&
        sale.date <= to &&
        sale.initialPaymentStatus !== "pending"
    )
    .reduce((sum, sale) => sum + sale.amountPaidAtSale, 0)
  const later = state.payments
    .filter((payment) => {
      const sale = state.sales.find((entry) => entry.id === payment.saleId)
      return (
        payment.date >= from &&
        payment.date <= to &&
        payment.status !== "pending" &&
        sale?.status === "completed"
      )
    })
    .reduce((sum, payment) => sum + payment.amount, 0)
  return salePayments + later
}

export function expensesBetween(state: FarmState, from: string, to: string) {
  return state.expenses
    .filter((expense) => expense.date >= from && expense.date <= to)
    .reduce((sum, expense) => sum + expense.amount, 0)
}

export function outstandingTotal(state: FarmState): number {
  return completedSales(state).reduce(
    (sum, sale) => sum + saleBalance(state, sale),
    0
  )
}

export function todayEggs(state: FarmState): number {
  const today = todayISO()
  return state.eggProduction
    .filter((record) => record.date === today)
    .reduce((sum, record) => sum + eggGood(record), 0)
}

export function todaySales(state: FarmState): number {
  const today = todayISO()
  return completedSales(state)
    .filter((sale) => sale.date === today)
    .reduce((sum, sale) => sum + sale.total, 0)
}

export function todayExpenses(state: FarmState): number {
  const today = todayISO()
  return state.expenses
    .filter((expense) => expense.date === today)
    .reduce((sum, expense) => sum + expense.amount, 0)
}

export function productionSeries(state: FarmState, days = 7) {
  const today = todayISO()
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - (days - 1))
    const records = state.eggProduction.filter((record) => record.date === date)
    return {
      date,
      eggs: records.reduce((sum, record) => sum + eggGood(record), 0),
      broken: records.reduce((sum, record) => sum + record.broken, 0),
    }
  })
}

export function mortalitySeries(state: FarmState, days = 7) {
  const today = todayISO()
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - (days - 1))
    return {
      date,
      deaths: state.mortality
        .filter((record) => record.date === date)
        .reduce((sum, record) => sum + record.qty, 0),
    }
  })
}

export function feedConsumedBetween(
  state: FarmState,
  from: string,
  to: string
): number {
  return state.feedIssues
    .filter((issue) => issue.date >= from && issue.date <= to)
    .reduce((sum, issue) => sum + issue.qtyKg, 0)
}

export function feedConsumedByBatch(state: FarmState, batchId: string): number {
  return state.feedIssues
    .filter((issue) => issue.batchId === batchId)
    .reduce((sum, issue) => sum + issue.qtyKg, 0)
}

export function salesByType(state: FarmState) {
  const totals = { egg: 0, bird: 0 }
  completedSales(state).forEach((sale) => {
    sale.items.forEach((item) => {
      totals[item.kind] += item.lineTotal
    })
  })
  return totals
}

export function expenseByCategory(state: FarmState) {
  const totals = new Map<string, number>()
  state.expenses.forEach((expense) => {
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount)
  })
  return Array.from(totals.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
}

export function dueVaccinations(state: FarmState) {
  const limit = addDays(todayISO(), 7)
  return state.vaccinations
    .filter(
      (vaccination) =>
        !vaccination.administeredDate &&
        vaccination.scheduledDate <= limit
    )
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
}

export function eggSaleLines(sale: Sale): SaleItem[] {
  return sale.items.filter((item) => item.kind === "egg")
}

export function birdSaleLines(sale: Sale): SaleItem[] {
  return sale.items.filter((item) => item.kind === "bird")
}

export function batchAgeDays(batch: Batch, date = todayISO()): number {
  const arrival = new Date(batch.arrivalDate).getTime()
  if (Number.isNaN(arrival)) return 0
  const end = new Date(date).getTime()
  return Math.max(0, Math.floor((end - arrival) / 86_400_000) + batch.ageAtArrivalDays)
}

export function unusualMortalityBatches(state: FarmState) {
  const threshold = state.settings.mortalityAlertPct ?? 3
  return state.batches
    .filter(
      (batch) =>
        batch.status !== "sold" &&
        batch.status !== "completed" &&
        batch.status !== "archived"
    )
    .map((batch) => ({
      batch,
      deaths: batchDeaths(state, batch.id),
      rate: batchMortalityRate(state, batch),
    }))
    .filter((entry) => entry.rate >= threshold)
}

export function missingDailyReportToday(state: FarmState): boolean {
  const today = todayISO()
  return !(state.dailyReports ?? []).some((report) => report.date === today)
}

export function syncAttentionCount(state: FarmState): number {
  return (state.syncQueue ?? []).filter(
    (item) => item.status === "failed" || item.status === "conflict_review"
  ).length
}

export function syncPendingCount(state: FarmState): number {
  return (state.syncQueue ?? []).filter(
    (item) => item.status === "pending" || item.status === "syncing"
  ).length
}

export function feedSeries(state: FarmState, days = 7) {
  const today = todayISO()
  const list: Array<{ date: string; kg: number }> = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset)
    const issued = state.feedIssues
      .filter((entry) => entry.date === date)
      .reduce((sum, entry) => sum + entry.qtyKg, 0)
    list.push({ date, kg: Math.round(issued * 10) / 10 })
  }
  return list
}

export interface BatchPerformanceRow {
  batch: Batch
  liveBirds: number
  mortalityPct: number
  layRatePct: number
  feedIssuedKg: number
  birdRevenue: number
  batchPurchaseCost: number
}

export function batchPerformanceSummary(state: FarmState): BatchPerformanceRow[] {
  const today = todayISO()
  const weekAgo = addDays(today, -6)

  return state.batches
    .filter((b) => b.status !== "archived")
    .map((batch) => {
      const liveBirds = batchLive(state, batch.id)
      const mortalityPct = batchMortalityRate(state, batch)
      const feedIssuedKg = state.feedIssues
        .filter((f) => f.batchId === batch.id)
        .reduce((sum, f) => sum + f.qtyKg, 0)

      let layRatePct = 0
      if (batch.type === "layer" && liveBirds > 0) {
        const recentRecords = state.eggProduction.filter(
          (r) => r.batchId === batch.id && r.date >= weekAgo && r.date <= today
        )
        if (recentRecords.length > 0) {
          const uniqueDays = new Set(recentRecords.map((r) => r.date)).size
          const goodTotal = recentRecords.reduce((sum, r) => sum + eggGood(r), 0)
          const avgDaily = goodTotal / Math.max(1, uniqueDays)
          layRatePct = Math.round((avgDaily / liveBirds) * 1000) / 10
        }
      }

      const birdRevenue = completedSales(state)
        .flatMap((sale) => sale.items)
        .filter((item) => item.kind === "bird" && item.batchId === batch.id)
        .reduce((sum, item) => sum + item.lineTotal, 0)

      const batchPurchaseCost = Math.round(batch.purchaseCost * batch.initialQty)

      return {
        batch,
        liveBirds,
        mortalityPct,
        layRatePct,
        feedIssuedKg: Math.round(feedIssuedKg * 10) / 10,
        birdRevenue,
        batchPurchaseCost,
      }
    })
}
