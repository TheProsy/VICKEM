"use client"

import { useMemo, useState } from "react"
import { Download, Printer } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import {
  AccessDenied,
  Badge,
  BarChart,
  Card,
  DataTable,
  PageHeader,
  Stat,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { can } from "@/lib/permissions"
import {
  batchAgeDays,
  batchDeaths,
  batchLive,
  batchMortalityRate,
  birdsByType,
  completedSales,
  customerStats,
  eggGood,
  eggStock,
  expensesBetween,
  feedStockKg,
  inventoryStock,
  outstandingTotal,
  paymentsBetween,
  revenueBetween,
  saleBalance,
  salePaid,
  salePaymentStatusLabel,
  supplierStats,
  totalBirds,
} from "@/lib/selectors"
import {
  addDays,
  dateShort,
  dateTime,
  kg,
  naira,
  startOfMonthISO,
  todayISO,
} from "@/lib/format"
import { downloadCsv } from "@/lib/export"
import type { PoultryType } from "@/lib/types"

type ReportTab =
  | "flock"
  | "eggs"
  | "mortality"
  | "feed"
  | "inventory"
  | "sales"
  | "expenses"
  | "customers"
  | "suppliers"

const REPORT_META: Record<
  ReportTab,
  { label: string; formula: string; unit: string; financeOnly?: boolean }
> = {
  flock: {
    label: "Flock summary",
    formula:
      "Closing live birds = Opening + Additions − Deaths − Sales ± Approved adjustments. Mortality % = Deaths ÷ Opening × 100.",
    unit: "Birds",
  },
  eggs: {
    label: "Egg production",
    formula:
      "Good eggs = Total collected − Broken − Dirty − Rejected. Production rate % = Total collected ÷ Live layers × 100.",
    unit: "Individual eggs",
  },
  mortality: {
    label: "Mortality",
    formula:
      "Mortality rate % = Deaths in period ÷ Batch opening count × 100 (denominator shown per batch).",
    unit: "Birds",
  },
  feed: {
    label: "Feed usage",
    formula: "Closing feed (kg) = Opening + Purchases (kg) − Issues (kg).",
    unit: "Kilograms (kg)",
  },
  inventory: {
    label: "Inventory",
    formula: "On-hand stock = Opening quantity + Net inventory movements.",
    unit: "Configured item unit",
  },
  sales: {
    label: "Sales & payments",
    formula:
      "Sale balance = Sale total − Confirmed payments (pending bank transfers excluded until confirmed).",
    unit: "NGN (₦)",
    financeOnly: true,
  },
  expenses: {
    label: "Expenses",
    formula:
      "Sum of recorded operating expenses and purchase-linked costs (each purchase counted once).",
    unit: "NGN (₦)",
    financeOnly: true,
  },
  customers: {
    label: "Customer balances",
    formula:
      "Outstanding = Sum of completed sale totals − Sum of confirmed customer payments.",
    unit: "NGN (₦)",
    financeOnly: true,
  },
  suppliers: {
    label: "Supplier balances",
    formula:
      "Payable = Sum of purchases − Sum of confirmed supplier payments.",
    unit: "NGN (₦)",
    financeOnly: true,
  },
}

export default function ReportsPage() {
  const { state, session } = useFarm()
  const today = todayISO()
  const [tab, setTab] = useState<ReportTab>("flock")
  const [from, setFrom] = useState(addDays(today, -29))
  const [to, setTo] = useState(today)
  const [typeFilter, setTypeFilter] = useState<"all" | PoultryType>("all")
  const [houseFilter, setHouseFilter] = useState<string>("all")
  const [batchFilter, setBatchFilter] = useState<string>("all")

  const filteredBatches = useMemo(() => {
    return state.batches.filter((batch) => {
      if (typeFilter !== "all" && batch.type !== typeFilter) return false
      if (houseFilter !== "all" && batch.houseId !== houseFilter) return false
      if (batchFilter !== "all" && batch.id !== batchFilter) return false
      return true
    })
  }, [state.batches, typeFilter, houseFilter, batchFilter])

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "reports.view")) {
    return (
      <FarmShell>
        <AccessDenied message="Reports are available to owners, managers, storekeepers and sales officers." />
      </FarmShell>
    )
  }

  const showFinance = can(session.role, "reports.finance")
  const availableTabs = (Object.keys(REPORT_META) as ReportTab[]).filter(
    (key) => showFinance || !REPORT_META[key].financeOnly
  )
  const activeTab = availableTabs.includes(tab) ? tab : "flock"
  const meta = REPORT_META[activeTab]
  const rangeText = `${dateShort(from)} to ${dateShort(to)}`

  const filteredEggs = state.eggProduction.filter((r) => {
    if (r.date < from || r.date > to) return false
    if (houseFilter !== "all" && r.houseId !== houseFilter) return false
    if (batchFilter !== "all" && r.batchId !== batchFilter) return false
    return true
  })

  const filteredMortality = state.mortality.filter((r) => {
    if (r.date < from || r.date > to) return false
    const batch = state.batches.find((b) => b.id === r.batchId)
    if (typeFilter !== "all" && batch?.type !== typeFilter) return false
    if (houseFilter !== "all" && batch?.houseId !== houseFilter) return false
    if (batchFilter !== "all" && r.batchId !== batchFilter) return false
    return true
  })

  const filteredFeedIssues = state.feedIssues.filter((i) => {
    if (i.date < from || i.date > to) return false
    if (houseFilter !== "all" && i.houseId !== houseFilter) return false
    if (batchFilter !== "all" && i.batchId !== batchFilter) return false
    return true
  })

  const filteredSales = completedSales(state).filter(
    (s) => s.date >= from && s.date <= to
  )

  const filteredExpenses = state.expenses.filter((e) => {
    if (e.date < from || e.date > to) return false
    if (batchFilter !== "all" && e.batchId !== batchFilter) return false
    return true
  })

  const handleExportCsv = () => {
    const csvMeta = {
      farmName: `${state.settings.farmName} (${state.settings.address}, ${state.settings.city})`,
      reportTitle: meta.label,
      dateRange: rangeText,
      formula: meta.formula,
    }
    if (activeTab === "flock") {
      downloadCsv(
        `vicfarm-flock-report-${from}-to-${to}.csv`,
        ["Code", "Batch", "Type", "House", "Opening", "Deaths", "Live", "Mortality %", "Age (days)"],
        filteredBatches.map((b) => [
          b.code,
          b.name,
          b.type,
          state.houses.find((h) => h.id === b.houseId)?.name ?? "",
          b.initialQty,
          batchDeaths(state, b.id),
          batchLive(state, b.id),
          batchMortalityRate(state, b),
          batchAgeDays(b),
        ]),
        csvMeta
      )
      return
    }
    if (activeTab === "eggs") {
      downloadCsv(
        `vicfarm-egg-production-${from}-to-${to}.csv`,
        ["Date", "House", "Batch", "Total", "Good", "Broken", "Dirty", "Rejected", "Recorded by"],
        filteredEggs.map((r) => [
          r.date,
          state.houses.find((h) => h.id === r.houseId)?.name ?? "",
          state.batches.find((b) => b.id === r.batchId)?.name ?? "",
          r.total,
          eggGood(r),
          r.broken,
          r.dirty,
          r.rejected,
          r.recordedBy,
        ]),
        csvMeta
      )
      return
    }
    if (activeTab === "mortality") {
      downloadCsv(
        `vicfarm-mortality-${from}-to-${to}.csv`,
        ["Date", "Batch", "Deaths", "Reason", "Observations", "Reported by"],
        filteredMortality.map((r) => [
          r.date,
          state.batches.find((b) => b.id === r.batchId)?.name ?? "",
          r.qty,
          r.reason,
          r.observations,
          r.reportedBy,
        ]),
        csvMeta
      )
      return
    }
    if (activeTab === "feed") {
      downloadCsv(
        `vicfarm-feed-usage-${from}-to-${to}.csv`,
        ["Product", "Bag size (kg)", "Stock on hand (kg)", "Reorder level (kg)", "Issued in range (kg)"],
        state.feedProducts.map((p) => [
          p.name,
          p.bagSizeKg,
          feedStockKg(state, p.id),
          p.minKg,
          filteredFeedIssues
            .filter((i) => i.productId === p.id)
            .reduce((s, i) => s + i.qtyKg, 0),
        ]),
        csvMeta
      )
      return
    }
    if (activeTab === "inventory") {
      downloadCsv(
        `vicfarm-inventory-${today}.csv`,
        ["Item", "Category", "Unit", "On hand", "Min level", "Location"],
        state.inventoryItems.map((item) => [
          item.name,
          item.category,
          item.unit,
          inventoryStock(state, item.id),
          item.minQty,
          item.location,
        ]),
        csvMeta
      )
      return
    }
    if (activeTab === "sales") {
      downloadCsv(
        `vicfarm-sales-${from}-to-${to}.csv`,
        ["Receipt", "Date", "Customer", "Total (NGN)", "Confirmed paid (NGN)", "Balance (NGN)", "Status"],
        filteredSales.map((s) => [
          s.number,
          s.date,
          s.customerName,
          s.total,
          salePaid(state, s),
          saleBalance(state, s),
          salePaymentStatusLabel(state, s),
        ]),
        csvMeta
      )
      return
    }
    if (activeTab === "expenses") {
      downloadCsv(
        `vicfarm-expenses-${from}-to-${to}.csv`,
        ["Ref", "Date", "Category", "Description", "Payee", "Method", "Amount (NGN)", "Recorded by"],
        filteredExpenses.map((e) => [
          e.ref,
          e.date,
          e.category,
          e.description,
          e.payee,
          e.method,
          e.amount,
          e.recordedBy,
        ]),
        csvMeta
      )
      return
    }
    if (activeTab === "customers") {
      downloadCsv(
        `vicfarm-customer-balances-${today}.csv`,
        ["Customer", "Phone", "Type", "Orders", "Total sales (NGN)", "Confirmed paid (NGN)", "Outstanding (NGN)"],
        state.customers.map((c) => {
          const st = customerStats(state, c.id)
          return [c.name, c.phone, c.type, st.count, st.totalSpent, st.paid, st.outstanding]
        }),
        csvMeta
      )
      return
    }
    downloadCsv(
      `vicfarm-supplier-balances-${today}.csv`,
      ["Supplier", "Phone", "Products", "Purchases", "Total (NGN)", "Paid (NGN)", "Payable (NGN)"],
      state.suppliers.map((s) => {
        const st = supplierStats(state, s.id)
        return [s.name, s.phone, s.products, st.count, st.total, st.paid, st.unpaid]
      }),
      csvMeta
    )
  }

  const productionDays = Array.from({ length: 14 }, (_, index) => {
    const date = addDays(to, index - 13)
    return {
      label: date.slice(5),
      value: filteredEggs
        .filter((record) => record.date === date)
        .reduce((sum, record) => sum + eggGood(record), 0),
    }
  })

  return (
    <FarmShell>
      <div className="mb-4 hidden border-b border-stone-300 pb-3 print:block">
        <p className="font-display text-xl font-bold text-forest-900">
          {state.settings.farmName} — {meta.label}
        </p>
        <p className="text-xs text-stone-600">
          {state.settings.address}, {state.settings.city}, {state.settings.state} · Range:{" "}
          {rangeText} · Generated {dateTime(new Date().toISOString())}
        </p>
      </div>

      <PageHeader
        title="Reports & Exports"
        subtitle={`${state.settings.farmName} operational and financial reports · ${rangeText}`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md bg-forest-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-forest-600"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap gap-1.5 print:hidden">
        {availableTabs.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={
              activeTab === key
                ? "rounded-full bg-forest-700 px-3 py-1.5 text-xs font-medium text-white"
                : "rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            }
          >
            {REPORT_META[key].label}
          </button>
        ))}
      </div>

      <Card className="mb-6 print:hidden">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-medium text-stone-600">
            From
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="mt-1 block rounded-md border border-stone-300 px-2.5 py-1.5 text-xs"
            />
          </label>
          <label className="text-xs font-medium text-stone-600">
            To
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="mt-1 block rounded-md border border-stone-300 px-2.5 py-1.5 text-xs"
            />
          </label>
          <label className="text-xs font-medium text-stone-600">
            Poultry type
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | PoultryType)}
              className="mt-1 block rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="all">All types</option>
              <option value="layer">Layers</option>
              <option value="broiler">Broilers</option>
              <option value="noiler">Noilers</option>
            </select>
          </label>
          <label className="text-xs font-medium text-stone-600">
            House
            <select
              value={houseFilter}
              onChange={(e) => setHouseFilter(e.target.value)}
              className="mt-1 block rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="all">All houses</option>
              {state.houses.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-medium text-stone-600">
            Batch
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="mt-1 block rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="all">All batches</option>
              {state.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => {
                setFrom(addDays(today, -6))
                setTo(today)
              }}
              className="rounded border border-stone-300 px-2.5 py-1.5 text-xs text-stone-600 hover:bg-stone-50"
            >
              7 days
            </button>
            <button
              type="button"
              onClick={() => {
                setFrom(startOfMonthISO())
                setTo(today)
              }}
              className="rounded border border-stone-300 px-2.5 py-1.5 text-xs text-stone-600 hover:bg-stone-50"
            >
              This month
            </button>
          </div>
        </div>
      </Card>

      <div className="mb-6 rounded-xl border border-forest-200 bg-mint-50 px-4 py-3 text-xs text-forest-900">
        <p>
          <strong>Formula:</strong> {meta.formula}
        </p>
        <p className="mt-1 text-forest-800">
          <strong>Unit:</strong> {meta.unit} · <strong>Freshness:</strong> Live from farm
          records ({dateTime(new Date().toISOString())})
        </p>
      </div>

      {activeTab === "flock" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Total live birds" value={totalBirds(state).toLocaleString()} />
            <Stat label="Layers" value={birdsByType(state, "layer").toLocaleString()} tone="good" />
            <Stat label="Broilers" value={birdsByType(state, "broiler").toLocaleString()} />
            <Stat label="Noilers" value={birdsByType(state, "noiler").toLocaleString()} />
          </div>
          <Card title="Flock summary by batch">
            <DataTable
              rows={filteredBatches}
              keyOf={(b) => b.id}
              empty="No batches match the selected filters."
              columns={[
                {
                  header: "Batch",
                  cell: (b) => (
                    <div>
                      <p className="font-medium">{b.name}</p>
                      <p className="text-xs text-stone-400">
                        {b.code} · {b.type} · Day {batchAgeDays(b)}
                      </p>
                    </div>
                  ),
                },
                {
                  header: "House",
                  cell: (b) => state.houses.find((h) => h.id === b.houseId)?.name ?? "—",
                },
                { header: "Opening", align: "right", cell: (b) => b.initialQty.toLocaleString() },
                { header: "Deaths", align: "right", cell: (b) => batchDeaths(state, b.id) },
                {
                  header: "Closing live",
                  align: "right",
                  cell: (b) => (
                    <span className="font-semibold text-forest-700">
                      {batchLive(state, b.id).toLocaleString()}
                    </span>
                  ),
                },
                {
                  header: "Mortality %",
                  align: "right",
                  cell: (b) => `${batchMortalityRate(state, b)}%`,
                },
              ]}
            />
          </Card>
        </div>
      )}

      {activeTab === "eggs" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Good eggs in range"
              value={filteredEggs.reduce((s, r) => s + eggGood(r), 0).toLocaleString()}
              tone="good"
            />
            <Stat
              label="Total collected"
              value={filteredEggs.reduce((s, r) => s + r.total, 0).toLocaleString()}
            />
            <Stat
              label="Broken / Dirty / Rejected"
              value={filteredEggs
                .reduce((s, r) => s + r.broken + r.dirty + r.rejected, 0)
                .toLocaleString()}
              tone="warn"
            />
            <Stat label="Current saleable stock" value={eggStock(state).toLocaleString()} />
          </div>
          <Card title="Daily good eggs (last 14 days in range)">
            <BarChart data={productionDays} />
          </Card>
          <Card title="Collection register">
            <DataTable
              rows={filteredEggs}
              keyOf={(r) => r.id}
              empty="No egg collections match the selected filters."
              columns={[
                { header: "Date", cell: (r) => dateShort(r.date) },
                { header: "House", cell: (r) => state.houses.find((h) => h.id === r.houseId)?.name ?? "—" },
                { header: "Batch", cell: (r) => state.batches.find((b) => b.id === r.batchId)?.name ?? "—" },
                { header: "Total", align: "right", cell: (r) => r.total },
                { header: "Good", align: "right", cell: (r) => eggGood(r) },
                { header: "Broken", align: "right", cell: (r) => r.broken },
                { header: "Dirty", align: "right", cell: (r) => r.dirty },
                { header: "Rejected", align: "right", cell: (r) => r.rejected },
              ]}
            />
          </Card>
        </div>
      )}

      {activeTab === "mortality" && (
        <Card title="Mortality log">
          <DataTable
            rows={filteredMortality}
            keyOf={(r) => r.id}
            empty="No mortality records match the selected filters."
            columns={[
              { header: "Date", cell: (r) => dateShort(r.date) },
              { header: "Batch", cell: (r) => state.batches.find((b) => b.id === r.batchId)?.name ?? "—" },
              { header: "Deaths", align: "right", cell: (r) => r.qty },
              { header: "Reason", cell: (r) => r.reason },
              { header: "Reported by", cell: (r) => r.reportedBy },
            ]}
          />
        </Card>
      )}

      {activeTab === "feed" && (
        <div className="space-y-6">
          <Card title="Feed stock & usage summary">
            <DataTable
              rows={state.feedProducts}
              keyOf={(p) => p.id}
              columns={[
                { header: "Feed product", cell: (p) => p.name },
                { header: "Bag size", align: "right", cell: (p) => kg(p.bagSizeKg) },
                { header: "On hand", align: "right", cell: (p) => kg(feedStockKg(state, p.id)) },
                { header: "Reorder level", align: "right", cell: (p) => kg(p.minKg) },
                {
                  header: "Issued in range",
                  align: "right",
                  cell: (p) =>
                    kg(
                      filteredFeedIssues
                        .filter((i) => i.productId === p.id)
                        .reduce((s, i) => s + i.qtyKg, 0)
                    ),
                },
              ]}
            />
          </Card>
        </div>
      )}

      {activeTab === "inventory" && (
        <Card title="Non-feed inventory">
          <DataTable
            rows={state.inventoryItems}
            keyOf={(i) => i.id}
            columns={[
              { header: "Item", cell: (i) => i.name },
              { header: "Category", cell: (i) => <Badge>{i.category}</Badge> },
              {
                header: "On hand",
                align: "right",
                cell: (i) => `${inventoryStock(state, i.id)} ${i.unit}`,
              },
              { header: "Minimum", align: "right", cell: (i) => `${i.minQty} ${i.unit}` },
              { header: "Location", cell: (i) => i.location },
            ]}
          />
        </Card>
      )}

      {activeTab === "sales" && showFinance && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Recorded sales" value={naira(revenueBetween(state, from, to))} />
            <Stat
              label="Confirmed cash collected"
              value={naira(paymentsBetween(state, from, to))}
              tone="good"
            />
            <Stat
              label="Total customer balances"
              value={naira(outstandingTotal(state))}
              tone="warn"
            />
          </div>
          <Card title="Sales in range">
            <DataTable
              rows={filteredSales}
              keyOf={(s) => s.id}
              empty="No sales match the selected date range."
              columns={[
                { header: "Receipt", cell: (s) => s.number },
                { header: "Date", cell: (s) => dateShort(s.date) },
                { header: "Customer", cell: (s) => s.customerName },
                { header: "Total", align: "right", cell: (s) => naira(s.total) },
                { header: "Confirmed paid", align: "right", cell: (s) => naira(salePaid(state, s)) },
                { header: "Balance", align: "right", cell: (s) => naira(saleBalance(state, s)) },
                { header: "Status", align: "right", cell: (s) => salePaymentStatusLabel(state, s) },
              ]}
            />
          </Card>
        </div>
      )}

      {activeTab === "expenses" && showFinance && (
        <div className="space-y-6">
          <Stat
            label="Total expenses in range"
            value={naira(expensesBetween(state, from, to))}
            tone="warn"
          />
          <Card title="Expenses register">
            <DataTable
              rows={filteredExpenses}
              keyOf={(e) => e.id}
              empty="No expenses match the selected filters."
              columns={[
                { header: "Ref", cell: (e) => e.ref },
                { header: "Date", cell: (e) => dateShort(e.date) },
                { header: "Category", cell: (e) => <Badge>{e.category.replace("_", " ")}</Badge> },
                { header: "Description", cell: (e) => e.description },
                { header: "Payee", cell: (e) => e.payee || "—" },
                { header: "Amount", align: "right", cell: (e) => naira(e.amount) },
              ]}
            />
          </Card>
        </div>
      )}

      {activeTab === "customers" && showFinance && (
        <Card title="Customer balances">
          <DataTable
            rows={state.customers}
            keyOf={(c) => c.id}
            empty="No customers recorded."
            columns={[
              { header: "Customer", cell: (c) => c.name },
              { header: "Phone", cell: (c) => c.phone },
              {
                header: "Sales",
                align: "right",
                cell: (c) => customerStats(state, c.id).count,
              },
              {
                header: "Total billed",
                align: "right",
                cell: (c) => naira(customerStats(state, c.id).totalSpent),
              },
              {
                header: "Confirmed paid",
                align: "right",
                cell: (c) => naira(customerStats(state, c.id).paid),
              },
              {
                header: "Outstanding",
                align: "right",
                cell: (c) => (
                  <span
                    className={
                      customerStats(state, c.id).outstanding > 0
                        ? "font-semibold text-danger-500"
                        : ""
                    }
                  >
                    {naira(customerStats(state, c.id).outstanding)}
                  </span>
                ),
              },
            ]}
          />
        </Card>
      )}

      {activeTab === "suppliers" && showFinance && (
        <Card title="Supplier balances">
          <DataTable
            rows={state.suppliers}
            keyOf={(s) => s.id}
            empty="No suppliers recorded."
            columns={[
              { header: "Supplier", cell: (s) => s.name },
              { header: "Phone", cell: (s) => s.phone },
              {
                header: "Purchases",
                align: "right",
                cell: (s) => supplierStats(state, s.id).count,
              },
              {
                header: "Total value",
                align: "right",
                cell: (s) => naira(supplierStats(state, s.id).total),
              },
              {
                header: "Paid",
                align: "right",
                cell: (s) => naira(supplierStats(state, s.id).paid),
              },
              {
                header: "Payable",
                align: "right",
                cell: (s) => (
                  <span
                    className={
                      supplierStats(state, s.id).unpaid > 0
                        ? "font-semibold text-danger-500"
                        : ""
                    }
                  >
                    {naira(supplierStats(state, s.id).unpaid)}
                  </span>
                ),
              },
            ]}
          />
        </Card>
      )}
    </FarmShell>
  )
}
