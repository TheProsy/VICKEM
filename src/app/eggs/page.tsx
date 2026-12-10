"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus, SlidersHorizontal } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import {
  AccessDenied,
  Badge,
  Card,
  DataTable,
  Field,
  Modal,
  PageHeader,
  SelectInput,
  Stat,
  TextArea,
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can } from "@/lib/permissions"
import {
  eggGood,
  eggStock,
  productionSeries,
  todayEggs,
  totalBirds,
  birdsByType,
} from "@/lib/selectors"
import { addDays, dateShort, todayISO } from "@/lib/format"

function emptyForm(houseId = "", batchId = "") {
  return {
    date: todayISO(),
    houseId,
    batchId,
    total: "",
    broken: "0",
    dirty: "0",
    rejected: "0",
    notes: "",
  }
}

export default function EggsPage() {
  const { state, session, online, actions } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [delta, setDelta] = useState("")
  const [reason, setReason] = useState("")

  const layerBatches = useMemo(
    () => state.batches.filter((batch) => batch.type === "layer"),
    [state.batches]
  )

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "eggs.record")) {
    return (
      <FarmShell>
        <AccessDenied message="Egg production records are available to owners, managers and attendants." />
      </FarmShell>
    )
  }

  const canAdjust = can(session.role, "sales.admin")
  const weekStart = addDays(todayISO(), -6)
  const weekGood = state.eggProduction
    .filter((record) => record.date >= weekStart)
    .reduce((sum, record) => sum + eggGood(record), 0)
  const brokenWeek = state.eggProduction
    .filter((record) => record.date >= weekStart)
    .reduce((sum, record) => sum + record.broken + record.dirty + record.rejected, 0)
  const layers = birdsByType(state, "layer")
  const series = productionSeries(state, 7)
  const avgPerLayer =
    layers > 0 && todayEggs(state) > 0
      ? Math.round((todayEggs(state) / layers) * 1000) / 10
      : 0

  const openForm = () => {
    const firstLayer = layerBatches[0]
    setForm(
      emptyForm(
        firstLayer?.houseId ?? state.houses[0]?.id ?? "",
        firstLayer?.id ?? ""
      )
    )
    setOpen(true)
  }

  const submit = () => {
    try {
      actions.recordEggProduction({
        date: form.date,
        houseId: form.houseId,
        batchId: form.batchId,
        total: Number(form.total),
        broken: Number(form.broken) || 0,
        dirty: Number(form.dirty) || 0,
        rejected: Number(form.rejected) || 0,
        notes: form.notes,
      })
      toast({
        title: online ? "Egg collection recorded" : "Saved offline - pending sync",
        description: online
          ? `${form.total} eggs added — good eggs increased stock.`
          : `${form.total} eggs queued locally in IndexedDB until internet returns.`,
      })
      setOpen(false)
    } catch (error) {
      toast({
        title: "Could not record collection",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const submitAdjustment = () => {
    try {
      actions.adjustEggStock(Number(delta), reason)
      toast({ title: "Egg stock adjusted", description: `${delta} eggs — ${reason}` })
      setAdjustOpen(false)
      setDelta("")
      setReason("")
    } catch (error) {
      toast({
        title: "Could not adjust stock",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Egg Production"
        subtitle="Record daily collections, losses and stock movements."
        actions={
          <div className="flex gap-2">
            {canAdjust && (
              <button
                type="button"
                onClick={() => setAdjustOpen(true)}
                className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                <SlidersHorizontal className="h-4 w-4" /> Adjust stock
              </button>
            )}
            <button
              type="button"
              onClick={openForm}
              className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
            >
              <Plus className="h-4 w-4" /> Record collection
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Saleable eggs in stock" value={eggStock(state).toLocaleString()} tone="good" />
        <Stat label="Good eggs today" value={todayEggs(state).toLocaleString()} hint={`${avgPerLayer}% of live layers`} />
        <Stat label="Good eggs this week" value={weekGood.toLocaleString()} />
        <Stat
          label="Losses this week"
          value={brokenWeek.toLocaleString()}
          hint="Broken, dirty & rejected"
          tone={brokenWeek > 0 ? "warn" : "default"}
        />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card title="Last 7 days" className="lg:col-span-2">
          <div className="space-y-2">
            {series.map((entry) => {
              const max = Math.max(1, ...series.map((item) => item.eggs))
              return (
                <div key={entry.date} className="flex items-center gap-3 text-sm">
                  <span className="w-16 shrink-0 text-xs text-stone-500">
                    {dateShort(entry.date).slice(0, 6)}
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-forest-500"
                      style={{ width: `${(entry.eggs / max) * 100}%` }}
                    />
                  </div>
                  <span className="w-14 text-right font-medium">{entry.eggs}</span>
                </div>
              )
            })}
          </div>
        </Card>
        <Card title="Houses">
          <ul className="space-y-2 text-sm">
            {state.houses.map((house) => {
              const batch = layerBatches.find((entry) => entry.houseId === house.id)
              return (
                <li key={house.id} className="flex items-center justify-between">
                  <span className="text-stone-600">{house.name}</span>
                  <span className="text-xs text-stone-400">
                    {batch ? batch.name : "No layer batch"}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-xs text-stone-400">
            Total birds: {totalBirds(state).toLocaleString()} · Layers:{" "}
            {layers.toLocaleString()}
          </p>
        </Card>
      </div>

      <Card title="Collection records">
        <DataTable
          rows={state.eggProduction}
          keyOf={(record) => record.id}
          empty="No egg collections recorded yet."
          columns={[
            { header: "Date", cell: (record) => dateShort(record.date) },
            {
              header: "House",
              cell: (record) =>
                state.houses.find((house) => house.id === record.houseId)?.name ?? "—",
            },
            {
              header: "Batch",
              cell: (record) =>
                state.batches.find((batch) => batch.id === record.batchId)?.name ?? "—",
            },
            { header: "Total", align: "right", cell: (record) => record.total },
            {
              header: "Good",
              align: "right",
              cell: (record) => (
                <span className="font-semibold text-forest-700">
                  {eggGood(record)}
                </span>
              ),
            },
            { header: "Broken", align: "right", cell: (record) => record.broken },
            { header: "Dirty", align: "right", cell: (record) => record.dirty },
            { header: "Rejected", align: "right", cell: (record) => record.rejected },
            {
              header: "Recorded by",
              cell: (record) => (
                <span className="text-xs text-stone-500">{record.recordedBy}</span>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record egg collection"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={layerBatches.length === 0}
              onClick={submit}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Save collection
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date">
              <TextInput
                type="date"
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
              />
            </Field>
            <Field label="House">
              <SelectInput
                value={form.houseId}
                onChange={(event) => {
                  const houseId = event.target.value
                  const batch = layerBatches.find((entry) => entry.houseId === houseId)
                  setForm({
                    ...form,
                    houseId,
                    batchId: batch?.id ?? "",
                  })
                }}
              >
                <option value="">Select house</option>
                {state.houses.map((house) => (
                  <option key={house.id} value={house.id}>
                    {house.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Field label="Layer batch">
            {layerBatches.length === 0 ? (
              <div className="rounded-lg bg-harvest-50 px-3 py-2 text-xs text-harvest-800">
                No layer batch yet.{" "}
                <Link href="/flocks" className="font-semibold underline">
                  Add a batch in Flock Management
                </Link>{" "}
                first, then come back to record eggs.
              </div>
            ) : (
              <SelectInput
                value={form.batchId}
                onChange={(event) => {
                  const batch = layerBatches.find((entry) => entry.id === event.target.value)
                  setForm({
                    ...form,
                    batchId: event.target.value,
                    houseId: batch?.houseId ?? form.houseId,
                  })
                }}
              >
                <option value="">Select batch</option>
                {layerBatches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.name} · {batch.code} ·{" "}
                    {state.houses.find((house) => house.id === batch.houseId)?.name ??
                      "No house"}
                  </option>
                ))}
              </SelectInput>
            )}
          </Field>
          {(() => {
            const chosenBatch = state.batches.find((b) => b.id === form.batchId)
            const previousEntry = state.eggProduction.find(
              (r) => r.batchId === form.batchId
            )
            const duplicateDate = state.eggProduction.some(
              (r) => r.batchId === form.batchId && r.date === form.date
            )
            return (
              <>
                {chosenBatch && (chosenBatch.type !== "layer" || chosenBatch.status === "sold" || chosenBatch.status === "archived") && (
                  <p className="rounded-md bg-harvest-100 px-3 py-2 text-xs text-harvest-800">
                    Warning: {chosenBatch.name} is marked as {chosenBatch.type} ({chosenBatch.status}).
                  </p>
                )}
                {previousEntry && (
                  <p className="rounded-md bg-stone-50 px-3 py-2 text-xs text-stone-600">
                    Last recorded for this batch: {dateShort(previousEntry.date)} —{" "}
                    <strong>{previousEntry.total}</strong> total ({eggGood(previousEntry)} good).
                    {duplicateDate && (
                      <span className="ml-1 font-medium text-harvest-700">
                        An entry already exists for {dateShort(form.date)}.
                      </span>
                    )}
                  </p>
                )}
              </>
            )
          })()}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Total collected">
              <TextInput
                type="number"
                inputMode="numeric"
                min={1}
                value={form.total}
                onChange={(event) => setForm({ ...form, total: event.target.value })}
              />
            </Field>
            <Field label="Broken">
              <TextInput
                type="number"
                inputMode="numeric"
                min={0}
                value={form.broken}
                onChange={(event) => setForm({ ...form, broken: event.target.value })}
              />
            </Field>
            <Field label="Dirty">
              <TextInput
                type="number"
                inputMode="numeric"
                min={0}
                value={form.dirty}
                onChange={(event) => setForm({ ...form, dirty: event.target.value })}
              />
            </Field>
            <Field label="Rejected">
              <TextInput
                type="number"
                inputMode="numeric"
                min={0}
                value={form.rejected}
                onChange={(event) => setForm({ ...form, rejected: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Notes">
            <TextArea
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              placeholder="Anything unusual observed during collection?"
            />
          </Field>
          {(() => {
            const tot = Number(form.total) || 0
            const losses =
              (Number(form.broken) || 0) +
              (Number(form.dirty) || 0) +
              (Number(form.rejected) || 0)
            const good = tot - losses
            const invalid = losses > tot
            return (
              <div
                className={
                  invalid
                    ? "rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                    : "rounded-md bg-forest-50 px-3 py-2 text-xs text-forest-800"
                }
              >
                {invalid
                  ? `Broken, dirty and rejected (${losses}) exceed total collected (${tot}).`
                  : `Good eggs available for stock = ${Math.max(0, good).toLocaleString()} eggs (only good eggs enter saleable stock).`}
              </div>
            )
          })()}
        </div>
      </Modal>

      <Modal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="Adjust egg stock"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdjustOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitAdjustment}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Apply adjustment
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field
            label="Quantity change"
            hint="Use a negative number for losses, e.g. -20 for spoilage."
          >
            <TextInput
              type="number"
              value={delta}
              onChange={(event) => setDelta(event.target.value)}
              placeholder="e.g. -20"
            />
          </Field>
          <Field label="Reason">
            <TextInput
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. Spoilage during transport"
            />
          </Field>
          <p className="text-xs text-stone-400">
            Current stock: {eggStock(state).toLocaleString()} eggs
          </p>
        </div>
      </Modal>
    </FarmShell>
  )
}
