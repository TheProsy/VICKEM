"use client"

import { useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  Egg,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react"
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
  batchPerformanceSummary,
  birdsByType,
  dueVaccinations,
  eggGood,
  eggStock,
  expensesBetween,
  feedSeries,
  lowFeedProducts,
  lowInventoryItems,
  missingDailyReportToday,
  mortalitySeries,
  outstandingTotal,
  paymentsBetween,
  productionSeries,
  revenueBetween,
  salePaymentStatusLabel,
  syncAttentionCount,
  totalBirds,
  totalFeedKg,
  unusualMortalityBatches,
} from "@/lib/selectors"
import {
  addDays,
  dateShort,
  kg,
  naira,
  startOfMonthISO,
  todayISO,
} from "@/lib/format"

type RangePreset = "today" | "7d" | "month" | "custom"

export default function DashboardPage() {
  const { state, session } = useFarm()
  const today = todayISO()
  const [preset, setPreset] = useState<RangePreset>("today")
  const [customFrom, setCustomFrom] = useState(startOfMonthISO())
  const [customTo, setCustomTo] = useState(today)

  if (!session) {
    return (
      <FarmShell>
        <p className="text-sm text-stone-500">Loading…</p>
      </FarmShell>
    )
  }

  if (!can(session.role, "dashboard.full")) {
    return (
      <FarmShell>
        <AccessDenied message="The farm dashboard is available to owners and managers. Use Today's Tasks for your daily checklist." />
      </FarmShell>
    )
  }

  const from =
    preset === "today"
      ? today
      : preset === "7d"
        ? addDays(today, -6)
        : preset === "month"
          ? startOfMonthISO()
          : customFrom
  const to = preset === "custom" ? customTo : today
  const rangeLabel =
    from === to ? dateShort(from) : `${dateShort(from)} – ${dateShort(to)}`

  const eggsInRange = state.eggProduction
    .filter((r) => r.date >= from && r.date <= to)
    .reduce((sum, r) => sum + eggGood(r), 0)
  const eggsTotalInRange = state.eggProduction
    .filter((r) => r.date >= from && r.date <= to)
    .reduce((sum, r) => sum + r.total, 0)
  const revenue = revenueBetween(state, from, to)
  const collected = paymentsBetween(state, from, to)
  const expenses = expensesBetween(state, from, to)
  const series = productionSeries(state, 7)
  const deaths = mortalitySeries(state, 7)
  const feedTrend = feedSeries(state, 7)
  const batchPerf = batchPerformanceSummary(state)
  const lowFeed = lowFeedProducts(state)
  const lowInventory = lowInventoryItems(state)
  const vaccines = dueVaccinations(state)
  const unusualMort = unusualMortalityBatches(state)
  const missingReport = missingDailyReportToday(state)
  const syncIssues = syncAttentionCount(state)
  const alerts =
    lowFeed.length +
    lowInventory.length +
    vaccines.length +
    unusualMort.length +
    (missingReport ? 1 : 0) +
    (syncIssues > 0 ? 1 : 0)

  return (
    <FarmShell>
      <PageHeader
        title={`Welcome back, ${session.name.split(" ")[0]}`}
        subtitle={`${state.settings.farmName} overview · ${rangeLabel}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-md border border-stone-300 bg-white p-1">
              {(
                [
                  { id: "today", label: "Today" },
                  { id: "7d", label: "7 days" },
                  { id: "month", label: "Month" },
                  { id: "custom", label: "Custom" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPreset(opt.id)}
                  className={
                    preset === opt.id
                      ? "rounded bg-forest-700 px-2.5 py-1 text-xs font-medium text-white"
                      : "rounded px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-50"
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {preset === "custom" && (
              <div className="flex items-center gap-1 text-xs">
                <input
                  type="date"
                  aria-label="From date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="rounded border border-stone-300 bg-white px-2 py-1"
                />
                <span>to</span>
                <input
                  type="date"
                  aria-label="To date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="rounded border border-stone-300 bg-white px-2 py-1"
                />
              </div>
            )}
            <Link
              href="/reports"
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              Open reports <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/flocks" className="block transition-transform hover:-translate-y-0.5">
          <Stat
            label="Total live birds"
            value={totalBirds(state).toLocaleString()}
            hint={`Opening + additions − deaths − sales · ${birdsByType(state, "layer")}L / ${birdsByType(state, "broiler")}B / ${birdsByType(state, "noiler")}N`}
          />
        </Link>
        <Link href="/eggs" className="block transition-transform hover:-translate-y-0.5">
          <Stat
            label="Good eggs collected"
            value={eggsInRange.toLocaleString()}
            hint={`${rangeLabel} (${eggsTotalInRange.toLocaleString()} total) · ${eggStock(state).toLocaleString()} in stock`}
            tone="good"
          />
        </Link>
        <Link href="/sales" className="block transition-transform hover:-translate-y-0.5">
          <Stat
            label="Recorded sales"
            value={naira(revenue)}
            hint={`${rangeLabel} · ${naira(collected)} confirmed cash received`}
            tone="good"
          />
        </Link>
        <Link href="/customers" className="block transition-transform hover:-translate-y-0.5">
          <Stat
            label="Outstanding balances"
            value={naira(outstandingTotal(state))}
            hint="Sale total minus confirmed payments"
            tone={outstandingTotal(state) > 0 ? "warn" : "default"}
          />
        </Link>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Link href="/sales" className="block">
          <Stat
            label="Confirmed cash received"
            value={naira(collected)}
            hint={`Confirmed cash, POS & settled transfers (${rangeLabel})`}
          />
        </Link>
        <Link href="/expenses" className="block">
          <Stat
            label="Recorded expenses"
            value={naira(expenses)}
            hint={`Operating costs & purchases (${rangeLabel})`}
            tone="warn"
          />
        </Link>
        <Link href="/feed" className="block">
          <Stat
            label="Feed on hand"
            value={kg(totalFeedKg(state))}
            hint={`${lowFeed.length} product(s) at or below reorder level`}
            tone={lowFeed.length > 0 ? "warn" : "default"}
          />
        </Link>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card title="Egg production — 7 days">
          <BarChart
            data={series.map((entry) => ({
              label: entry.date.slice(5),
              value: entry.eggs,
            }))}
          />
        </Card>
        <Card title="Feed issued — 7 days (kg)">
          <BarChart
            data={feedTrend.map((entry) => ({
              label: entry.date.slice(5),
              value: entry.kg,
            }))}
            color="bg-harvest-500"
          />
        </Card>
        <Card title="Mortality — 7 days (birds)">
          <BarChart
            data={deaths.map((entry) => ({
              label: entry.date.slice(5),
              value: entry.deaths,
            }))}
            color="bg-danger-500"
          />
        </Card>
      </div>

      {batchPerf.length > 0 && (
        <div className="mb-6">
          <Card
            title="Batch performance &amp; lay rate"
            action={
              <Link href="/flocks" className="text-xs font-medium text-forest-700 hover:underline">
                Manage flocks
              </Link>
            }
          >
            <DataTable
              rows={batchPerf}
              keyOf={(row) => row.batch.id}
              columns={[
                {
                  header: "Batch",
                  cell: (row) => (
                    <div>
                      <p className="font-medium text-stone-900">{row.batch.name}</p>
                      <p className="text-xs text-stone-400 capitalize">
                        {row.batch.code} · {row.batch.type}
                      </p>
                    </div>
                  ),
                },
                {
                  header: "Live birds",
                  align: "right",
                  cell: (row) => row.liveBirds.toLocaleString(),
                },
                {
                  header: "7d Lay rate",
                  align: "right",
                  cell: (row) =>
                    row.batch.type === "layer" ? `${row.layRatePct}%` : "—",
                },
                {
                  header: "Feed issued",
                  align: "right",
                  cell: (row) => kg(row.feedIssuedKg),
                },
                {
                  header: "Mortality",
                  align: "right",
                  cell: (row) => (
                    <Badge
                      tone={
                        row.mortalityPct >= (state.settings.mortalityAlertPct ?? 3)
                          ? "red"
                          : "green"
                      }
                    >
                      {row.mortalityPct}%
                    </Badge>
                  ),
                },
                {
                  header: "Bird sales",
                  align: "right",
                  cell: (row) => naira(row.birdRevenue),
                },
              ]}
            />
          </Card>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title="Alerts"
          className="lg:col-span-1"
          action={<Badge tone={alerts > 0 ? "amber" : "green"}>{alerts} open</Badge>}
        >
          <ul className="space-y-3 text-sm">
            {syncIssues > 0 && (
              <li className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger-500" />
                <span>
                  <span className="font-medium text-stone-800">
                    Offline sync review ({syncIssues})
                  </span>
                  <span className="block text-xs text-stone-500">
                    Open the Sync Centre in the header to resolve queued conflicts.
                  </span>
                </span>
              </li>
            )}
            {missingReport && (
              <li className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
                <Link href="/today" className="hover:underline">
                  <span className="font-medium text-stone-800">
                    Daily report not submitted today
                  </span>
                  <span className="block text-xs text-stone-500">
                    Check Today&apos;s Tasks to review daily completion.
                  </span>
                </Link>
              </li>
            )}
            {unusualMort.map(({ batch, rate }) => (
              <li key={batch.id} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger-500" />
                <Link href="/mortality" className="hover:underline">
                  <span className="font-medium text-stone-800">
                    Elevated mortality: {batch.name} ({rate}%)
                  </span>
                  <span className="block text-xs text-stone-500">
                    Exceeds configured {state.settings.mortalityAlertPct ?? 3}% review threshold.
                  </span>
                </Link>
              </li>
            ))}
            {lowFeed.map((product) => (
              <li key={product.id} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
                <Link href="/feed" className="hover:underline">
                  <span className="font-medium text-stone-800">{product.name}</span>
                  <span className="block text-xs text-stone-500">
                    Feed stock low — reorder before it runs out.
                  </span>
                </Link>
              </li>
            ))}
            {lowInventory.map((item) => (
              <li key={item.id} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
                <Link href="/inventory" className="hover:underline">
                  <span className="font-medium text-stone-800">{item.name}</span>
                  <span className="block text-xs text-stone-500">
                    Inventory at or below minimum level.
                  </span>
                </Link>
              </li>
            ))}
            {vaccines.slice(0, 3).map((vaccination) => {
              const batch = state.batches.find((entry) => entry.id === vaccination.batchId)
              return (
                <li key={vaccination.id} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
                  <Link href="/health" className="hover:underline">
                    <span className="font-medium text-stone-800">
                      {vaccination.vaccine}
                    </span>
                    <span className="block text-xs text-stone-500">
                      Due {dateShort(vaccination.scheduledDate)} for{" "}
                      {batch?.name ?? "batch"}.
                    </span>
                  </Link>
                </li>
              )
            })}
            {alerts === 0 && (
              <li className="text-sm text-stone-500">
                No active stock, mortality, report or sync alerts.
              </li>
            )}
          </ul>
        </Card>

        <Card title="Recent activity" className="lg:col-span-1">
          <ul className="space-y-3 text-sm">
            {state.activity.slice(0, 6).map((entry) => (
              <li key={entry.id}>
                <p className="font-medium capitalize text-stone-800">
                  {entry.module} · {entry.action}
                </p>
                <p className="text-xs text-stone-500">
                  {entry.details} · {entry.actor}
                </p>
              </li>
            ))}
          </ul>
          <Link
            href="/activity"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline"
          >
            View all activity <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card title={`Financial summary (${rangeLabel})`} className="lg:col-span-1">
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-stone-500">
                <TrendingUp className="h-4 w-4" /> Recorded sales
              </dt>
              <dd className="font-semibold tabular-nums text-stone-900">{naira(revenue)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-stone-500">
                <Wallet className="h-4 w-4" /> Cash received
              </dt>
              <dd className="font-semibold tabular-nums text-stone-900">{naira(collected)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-stone-500">
                <ShoppingCart className="h-4 w-4" /> Recorded expenses
              </dt>
              <dd className="font-semibold tabular-nums text-stone-900">{naira(expenses)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-stone-100 pt-3">
              <dt className="flex items-center gap-1.5 text-stone-500">
                <Egg className="h-4 w-4" /> Customer balances
              </dt>
              <dd className="font-semibold tabular-nums text-harvest-700">
                {naira(outstandingTotal(state))}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-stone-400">
            Sales, confirmed cash collected and expenses are shown separately (not combined into an unsupported profit figure).
          </p>
        </Card>
      </div>

      <div className="mt-6">
        <Card
          title="Latest sales"
          action={
            <Link href="/sales" className="text-xs font-medium text-forest-700 hover:underline">
              All sales
            </Link>
          }
        >
          <DataTable
            rows={state.sales.slice(0, 5)}
            keyOf={(sale) => sale.id}
            columns={[
              { header: "Receipt", cell: (sale) => sale.number },
              { header: "Customer", cell: (sale) => sale.customerName || "Walk-in" },
              { header: "Date", cell: (sale) => dateShort(sale.date) },
              { header: "Total", align: "right", cell: (sale) => naira(sale.total) },
              {
                header: "Status",
                align: "right",
                cell: (sale) => {
                  const label = salePaymentStatusLabel(state, sale)
                  const tone =
                    label === "Voided"
                      ? "red"
                      : label === "Paid"
                        ? "green"
                        : label === "Partially paid"
                          ? "amber"
                          : "neutral"
                  return <Badge tone={tone}>{label}</Badge>
                },
              },
            ]}
            empty="No sales recorded yet."
          />
        </Card>
      </div>
    </FarmShell>
  )
}
