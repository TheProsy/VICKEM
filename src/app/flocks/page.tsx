"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRightLeft, Plus } from "lucide-react"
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
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can } from "@/lib/permissions"
import type { Batch, BatchStatus, PoultryType } from "@/lib/types"
import {
  batchAgeDays,
  batchDeaths,
  batchLive,
  batchMortalityRate,
  birdsByType,
  feedConsumedByBatch,
  houseLiveBirds,
  totalBirds,
} from "@/lib/selectors"
import { dateShort, dateTime, kg, naira, todayISO } from "@/lib/format"

const TYPE_LABEL: Record<string, string> = {
  layer: "Layers",
  broiler: "Broilers",
  noiler: "Noilers",
}

function emptyForm() {
  return {
    name: "",
    type: "layer",
    breed: "",
    initialQty: "",
    arrivalDate: todayISO(),
    houseId: "",
    supplierId: "",
    unitCost: "",
  }
}

export default function FlocksPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<"all" | PoultryType>("all")
  const [houseFilter, setHouseFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<"all" | BatchStatus>("all")
  const [transfer, setTransfer] = useState({
    fromBatchId: "",
    toHouseId: "",
    qty: "",
    reason: "House rotation",
  })

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.batches.filter((batch) => {
      if (typeFilter !== "all" && batch.type !== typeFilter) return false
      if (houseFilter !== "all" && batch.houseId !== houseFilter) return false
      if (statusFilter !== "all" && batch.status !== statusFilter) return false
      if (
        q &&
        !batch.name.toLowerCase().includes(q) &&
        !batch.code.toLowerCase().includes(q) &&
        !batch.breed.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [state.batches, search, typeFilter, houseFilter, statusFilter])

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "eggs.record")) {
    return (
      <FarmShell>
        <AccessDenied message="Flock records are available to owners, managers and attendants." />
      </FarmShell>
    )
  }

  const canManage = can(session.role, "flock.manage")

  const submitTransfer = () => {
    try {
      actions.transferBirds({
        fromBatchId: transfer.fromBatchId,
        toHouseId: transfer.toHouseId,
        qty: Number(transfer.qty),
        reason: transfer.reason,
      })
      toast({
        title: "Birds transferred",
        description: "Source and destination house counts updated.",
      })
      setTransferOpen(false)
    } catch (error) {
      toast({
        title: "Could not transfer birds",
        description: error instanceof Error ? error.message : "Check the transfer details.",
        variant: "destructive",
      })
    }
  }

  const submit = () => {
    setSaving(true)
    try {
      actions.addBatch({
        name: form.name,
        type: form.type as "layer" | "broiler" | "noiler",
        breed: form.breed,
        initialQty: Number(form.initialQty),
        arrivalDate: form.arrivalDate,
        houseId: form.houseId,
        supplierId: form.supplierId || undefined,
        unitCost: Number(form.unitCost) || 0,
      })
      toast({ title: "Batch created", description: `${form.name} was added to the flock.` })
      setOpen(false)
      setForm(emptyForm())
    } catch (error) {
      toast({
        title: "Could not create batch",
        description: error instanceof Error ? error.message : "Check the form and try again.",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Flock Management"
        subtitle="Track every batch by house, age, live count and mortality."
        actions={
          canManage ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const first = state.batches.find((b) => batchLive(state, b.id) > 0)
                  const otherHouse = state.houses.find(
                    (h) => h.active && h.id !== first?.houseId
                  )
                  setTransfer({
                    fromBatchId: first?.id ?? "",
                    toHouseId: otherHouse?.id ?? "",
                    qty: first ? String(batchLive(state, first.id)) : "",
                    reason: "House rotation",
                  })
                  setTransferOpen(true)
                }}
                className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                <ArrowRightLeft className="h-4 w-4" /> Transfer birds
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm({
                    ...emptyForm(),
                    houseId: state.houses.find((h) => h.active)?.id ?? "",
                  })
                  setOpen(true)
                }}
                className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
              >
                <Plus className="h-4 w-4" /> New batch
              </button>
            </div>
          ) : undefined
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Live birds" value={totalBirds(state).toLocaleString()} />
        <Stat label="Layers" value={birdsByType(state, "layer")} tone="good" />
        <Stat label="Broilers" value={birdsByType(state, "broiler")} />
        <Stat label="Noilers" value={birdsByType(state, "noiler")} />
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {state.houses.map((house) => {
          const live = houseLiveBirds(state, house.id)
          return (
            <div
              key={house.id}
              className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-stone-900">{house.name}</p>
                <Badge tone={house.active ? "green" : "neutral"}>
                  {house.active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-forest-800">
                {live.toLocaleString()}
              </p>
              <p className="mt-0.5 text-xs text-stone-500">
                {house.capacity > 0
                  ? `${live} / ${house.capacity} capacity`
                  : "Live birds"}
                {house.useType ? ` · ${house.useType}` : ""}
              </p>
            </div>
          )
        })}
      </div>

      <Card
        title="Batches"
        action={
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search batch or breed…"
              className="w-40 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs"
            />
            <select
              aria-label="Filter by poultry type"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as "all" | PoultryType)
              }
              className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs"
            >
              <option value="all">All types</option>
              <option value="layer">Layers</option>
              <option value="broiler">Broilers</option>
              <option value="noiler">Noilers</option>
            </select>
            <select
              aria-label="Filter by house"
              value={houseFilter}
              onChange={(event) => setHouseFilter(event.target.value)}
              className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs"
            >
              <option value="all">All houses</option>
              {state.houses.map((house) => (
                <option key={house.id} value={house.id}>
                  {house.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | BatchStatus)
              }
              className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs"
            >
              <option value="all">All statuses</option>
              <option value="growing">Growing</option>
              <option value="laying">Laying</option>
              <option value="sold">Sold</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        }
      >
        <DataTable
          rows={filteredBatches}
          keyOf={(batch) => batch.id}
          empty="No batches match the selected filters."
          columns={[
            {
              header: "Batch",
              cell: (batch) => (
                <button
                  type="button"
                  onClick={() => setSelectedBatch(batch)}
                  className="text-left hover:underline"
                >
                  <p className="font-medium text-forest-800">{batch.name}</p>
                  <p className="text-xs text-stone-500">
                    {batch.code} · {batch.breed || "—"}
                  </p>
                </button>
              ),
            },
            {
              header: "House",
              cell: (batch) =>
                state.houses.find((house) => house.id === batch.houseId)?.name ?? "—",
            },
            {
              header: "Type",
              cell: (batch) => <Badge>{TYPE_LABEL[batch.type]}</Badge>,
            },
            {
              header: "Arrived",
              cell: (batch) =>
                `${dateShort(batch.arrivalDate)} (day ${batchAgeDays(batch)})`,
            },
            {
              header: "Initial",
              align: "right",
              cell: (batch) => batch.initialQty.toLocaleString(),
            },
            {
              header: "Deaths",
              align: "right",
              cell: (batch) => {
                const deaths = batchDeaths(state, batch.id)
                return (
                  <span>
                    {deaths}
                    <span className="ml-1 text-xs text-stone-400">
                      ({batchMortalityRate(state, batch)}%)
                    </span>
                  </span>
                )
              },
            },
            {
              header: "Live",
              align: "right",
              cell: (batch) => (
                <span className="font-semibold text-forest-700">
                  {batchLive(state, batch.id).toLocaleString()}
                </span>
              ),
            },
            {
              header: "Feed used",
              align: "right",
              cell: (batch) => kg(feedConsumedByBatch(state, batch.id)),
            },
            {
              header: "Cost",
              align: "right",
              cell: (batch) =>
                naira(batch.purchaseCost * batch.initialQty),
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New batch"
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
              disabled={saving}
              onClick={submit}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? "Saving…" : "Create batch"}
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Batch name">
            <TextInput
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="e.g. Layer Batch 004"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Poultry type">
              <SelectInput
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value })}
              >
                <option value="layer">Layer</option>
                <option value="broiler">Broiler</option>
                <option value="noiler">Noiler</option>
              </SelectInput>
            </Field>
            <Field label="Breed">
              <TextInput
                value={form.breed}
                onChange={(event) => setForm({ ...form, breed: event.target.value })}
                placeholder="e.g. Isa Brown"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Initial quantity">
              <TextInput
                type="number"
                min={1}
                value={form.initialQty}
                onChange={(event) =>
                  setForm({ ...form, initialQty: event.target.value })
                }
              />
            </Field>
            <Field label="Arrival date">
              <TextInput
                type="date"
                value={form.arrivalDate}
                onChange={(event) =>
                  setForm({ ...form, arrivalDate: event.target.value })
                }
              />
            </Field>
          </div>
          {state.houses.filter((house) => house.active).length === 0 && (
            <p className="rounded-lg bg-harvest-50 px-3 py-2 text-xs text-harvest-800">
              No active poultry house yet.{" "}
              <Link href="/settings" className="font-semibold underline">
                Add a house in Settings
              </Link>{" "}
              first, then create the batch here.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="House">
              <SelectInput
                value={form.houseId}
                onChange={(event) => setForm({ ...form, houseId: event.target.value })}
              >
                <option value="">Select house</option>
                {state.houses
                  .filter((house) => house.active)
                  .map((house) => (
                  <option key={house.id} value={house.id}>
                    {house.name} · {house.capacity} capacity
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Supplier (optional)">
              <SelectInput
                value={form.supplierId}
                onChange={(event) =>
                  setForm({ ...form, supplierId: event.target.value })
                }
              >
                <option value="">—</option>
                {state.suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Field label="Cost per bird (₦)" hint="Creates a linked purchase and expense.">
            <TextInput
              type="number"
              min={0}
              value={form.unitCost}
              onChange={(event) => setForm({ ...form, unitCost: event.target.value })}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transfer birds between houses"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTransferOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitTransfer}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Confirm transfer
            </button>
          </div>
        }
      >
        {(() => {
          const src = state.batches.find((b) => b.id === transfer.fromBatchId)
          const srcLive = src ? batchLive(state, src.id) : 0
          const qtyNum = Number(transfer.qty) || 0
          const after = Math.max(0, srcLive - qtyNum)
          return (
            <div className="grid gap-3">
              <Field label="Source batch">
                <SelectInput
                  value={transfer.fromBatchId}
                  onChange={(event) => {
                    const b = state.batches.find((entry) => entry.id === event.target.value)
                    setTransfer({
                      ...transfer,
                      fromBatchId: event.target.value,
                      qty: b ? String(batchLive(state, b.id)) : "",
                    })
                  }}
                >
                  <option value="">Select batch</option>
                  {state.batches
                    .filter((b) => batchLive(state, b.id) > 0)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({batchLive(state, b.id)} live ·{" "}
                        {state.houses.find((h) => h.id === b.houseId)?.name ?? "—"})
                      </option>
                    ))}
                </SelectInput>
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Destination house">
                  <SelectInput
                    value={transfer.toHouseId}
                    onChange={(event) =>
                      setTransfer({ ...transfer, toHouseId: event.target.value })
                    }
                  >
                    <option value="">Select house</option>
                    {state.houses
                      .filter((h) => h.active && h.id !== src?.houseId)
                      .map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({houseLiveBirds(state, h.id)} live)
                        </option>
                      ))}
                  </SelectInput>
                </Field>
                <Field label="Birds to transfer">
                  <TextInput
                    type="number"
                    min={1}
                    max={srcLive}
                    value={transfer.qty}
                    onChange={(event) =>
                      setTransfer({ ...transfer, qty: event.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Reason">
                <TextInput
                  value={transfer.reason}
                  onChange={(event) =>
                    setTransfer({ ...transfer, reason: event.target.value })
                  }
                  placeholder="e.g. Moving growers to layer house"
                />
              </Field>
              {src && (
                <div className="rounded-lg bg-mint-100 px-3 py-2 text-xs text-forest-900">
                  Before transfer: <strong>{srcLive}</strong> live in source · After
                  transfer: <strong>{after}</strong> remaining in source · Total farm
                  birds stays <strong>{totalBirds(state).toLocaleString()}</strong>.
                </div>
              )}
            </div>
          )
        })()}
      </Modal>

      <Modal
        open={Boolean(selectedBatch)}
        onClose={() => setSelectedBatch(null)}
        title={selectedBatch ? `${selectedBatch.name} (${selectedBatch.code})` : "Batch details"}
        wide
      >
        {selectedBatch && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-stone-200 p-3">
                <p className="text-xs text-stone-500">Live birds</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-forest-800">
                  {batchLive(state, selectedBatch.id).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-stone-200 p-3">
                <p className="text-xs text-stone-500">Opening count</p>
                <p className="mt-1 text-xl font-bold tabular-nums">
                  {selectedBatch.initialQty.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-stone-200 p-3">
                <p className="text-xs text-stone-500">Mortality</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-danger-500">
                  {batchDeaths(state, selectedBatch.id)} (
                  {batchMortalityRate(state, selectedBatch)}%)
                </p>
              </div>
              <div className="rounded-lg border border-stone-200 p-3">
                <p className="text-xs text-stone-500">Feed used</p>
                <p className="mt-1 text-xl font-bold tabular-nums">
                  {kg(feedConsumedByBatch(state, selectedBatch.id))}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold text-stone-800">
                Flock movement timeline
              </h3>
              <ul className="max-h-64 divide-y divide-stone-100 overflow-y-auto rounded-lg border border-stone-200">
                {(state.flockMovements ?? [])
                  .filter((m) => m.batchId === selectedBatch.id)
                  .map((m) => (
                    <li key={m.id} className="flex items-center justify-between px-3 py-2 text-xs">
                      <div>
                        <span className="font-semibold capitalize text-stone-800">
                          {m.type.replace("_", " ")}
                        </span>
                        <span className="ml-2 text-stone-500">{m.reason}</span>
                        <p className="text-[11px] text-stone-400">
                          {dateTime(m.at)} · by {m.actor}
                        </p>
                      </div>
                      <span
                        className={
                          m.qty >= 0
                            ? "font-semibold tabular-nums text-forest-700"
                            : "font-semibold tabular-nums text-danger-500"
                        }
                      >
                        {m.qty >= 0 ? `+${m.qty}` : m.qty}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </FarmShell>
  )
}
