"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import {
  AccessDenied,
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
  batchDeaths,
  batchLive,
  batchMortalityRate,
  mortalitySeries,
  totalBirds,
} from "@/lib/selectors"
import { addDays, dateShort, todayISO } from "@/lib/format"

function emptyForm(batchId = "") {
  return {
    date: todayISO(),
    batchId,
    qty: "",
    reason: "Unknown",
    observations: "",
  }
}

export default function MortalityPage() {
  const { state, session, online, actions } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm())

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "mortality.record")) {
    return (
      <FarmShell>
        <AccessDenied message="Mortality records are available to owners, managers and attendants." />
      </FarmShell>
    )
  }

  const totalDeaths = state.mortality.reduce((sum, record) => sum + record.qty, 0)
  const initial = state.batches.reduce((sum, batch) => sum + batch.initialQty, 0)
  const rate = initial > 0 ? Math.round((totalDeaths / initial) * 1000) / 10 : 0
  const weekStart = addDays(todayISO(), -6)
  const weekDeaths = state.mortality
    .filter((record) => record.date >= weekStart)
    .reduce((sum, record) => sum + record.qty, 0)
  const series = mortalitySeries(state, 7)

  const submit = () => {
    try {
      actions.recordMortality({
        date: form.date,
        batchId: form.batchId,
        qty: Number(form.qty),
        reason: form.reason,
        observations: form.observations,
      })
      toast({
        title: online ? "Mortality recorded" : "Saved offline - pending sync",
        description: online
          ? `${form.qty} death(s) logged and live count updated.`
          : `${form.qty} death(s) queued locally. Central live count updates after sync.`,
      })
      setOpen(false)
      setForm(emptyForm())
    } catch (error) {
      toast({
        title: "Could not record mortality",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Mortality Records"
        subtitle="Every death reduces the live count of its batch immediately."
        actions={
          <button
            type="button"
            onClick={() => {
              setForm(emptyForm(state.batches[0]?.id ?? ""))
              setOpen(true)
            }}
            className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
          >
            <Plus className="h-4 w-4" /> Record mortality
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total deaths" value={totalDeaths.toLocaleString()} tone="bad" />
        <Stat label="Deaths this week" value={weekDeaths} tone={weekDeaths > 0 ? "warn" : "good"} />
        <Stat label="Overall mortality rate" value={`${rate}%`} hint={`${totalBirds(state).toLocaleString()} birds currently live`} />
        <Stat label="Batches monitored" value={state.batches.length} />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card title="Last 7 days" className="lg:col-span-2">
          <div className="space-y-2">
            {series.map((entry) => {
              const max = Math.max(1, ...series.map((item) => item.deaths))
              return (
                <div key={entry.date} className="flex items-center gap-3 text-sm">
                  <span className="w-16 shrink-0 text-xs text-stone-500">
                    {dateShort(entry.date).slice(0, 6)}
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-danger-500"
                      style={{ width: `${(entry.deaths / max) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-medium">{entry.deaths}</span>
                </div>
              )
            })}
          </div>
        </Card>
        <Card title="By batch">
          <ul className="space-y-3">
            {state.batches.map((batch) => (
              <li key={batch.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-stone-800">{batch.name}</p>
                  <p className="text-xs text-stone-400">
                    {batchLive(state, batch.id)} live of {batch.initialQty}
                  </p>
                </div>
                <span className="text-xs text-stone-500">
                  {batchDeaths(state, batch.id)} ({batchMortalityRate(state, batch)}%)
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Recorded deaths">
        <DataTable
          rows={state.mortality}
          keyOf={(record) => record.id}
          empty="No mortality recorded. That is a good sign."
          columns={[
            { header: "Date", cell: (record) => dateShort(record.date) },
            {
              header: "Batch",
              cell: (record) =>
                state.batches.find((batch) => batch.id === record.batchId)?.name ?? "—",
            },
            {
              header: "Deaths",
              align: "right",
              cell: (record) => (
                <span className="font-semibold text-danger-500">{record.qty}</span>
              ),
            },
            { header: "Reason", cell: (record) => record.reason },
            {
              header: "Observations",
              cell: (record) => (
                <span className="text-xs text-stone-500">
                  {record.observations || "—"}
                </span>
              ),
            },
            {
              header: "Reported by",
              cell: (record) => record.reportedBy,
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record mortality"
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
              onClick={submit}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Save record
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
            <Field label="Batch">
              <SelectInput
                value={form.batchId}
                onChange={(event) => setForm({ ...form, batchId: event.target.value })}
              >
                <option value="">Select batch</option>
                {state.batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.name} ({batchLive(state, batch.id)} live)
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Field
            label="Number of deaths"
            hint={
              form.batchId
                ? `${batchLive(state, form.batchId)} birds currently live in this batch.`
                : "Select a batch first."
            }
          >
            <TextInput
              type="number"
              inputMode="numeric"
              min={1}
              value={form.qty}
              onChange={(event) => setForm({ ...form, qty: event.target.value })}
            />
          </Field>
          {form.batchId && (Number(form.qty) || 0) > 0 && (() => {
            const currentLive = batchLive(state, form.batchId)
            const qtyNum = Number(form.qty) || 0
            const nextLive = currentLive - qtyNum
            return (
              <p
                className={
                  nextLive < 0
                    ? "rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                    : "rounded-md bg-harvest-50 px-3 py-2 text-xs text-harvest-900"
                }
              >
                {nextLive < 0
                  ? `Cannot exceed ${currentLive} live birds in this batch.`
                  : `Confirmation: Live count will move from ${currentLive} to ${nextLive} after sync.`}
              </p>
            )
          })()}
          <Field label="Reason">
            <SelectInput
              value={form.reason}
              onChange={(event) => setForm({ ...form, reason: event.target.value })}
            >
              <option>Unknown</option>
              <option>Disease</option>
              <option>Heat stress</option>
              <option>Predator</option>
              <option>Injury</option>
              <option>Culling</option>
              <option>Other</option>
            </SelectInput>
          </Field>
          <Field label="Observations">
            <TextArea
              value={form.observations}
              onChange={(event) =>
                setForm({ ...form, observations: event.target.value })
              }
              placeholder="What did you notice? Symptoms, location, time of day…"
            />
          </Field>
        </div>
      </Modal>
    </FarmShell>
  )
}
