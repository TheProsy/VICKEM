"use client"

import { useEffect, useMemo, useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  Field,
  Modal,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import type { NewSaleItemInput, Sale } from "@/lib/types"
import { eggStock, batchLive } from "@/lib/selectors"
import { naira, todayISO } from "@/lib/format"

interface Line {
  key: string
  kind: "egg" | "bird"
  eggUnitId: string
  batchId: string
  qty: string
  unitPrice: string
}

export interface SalePrefill {
  customerName?: string
  customerPhone?: string
  product?: string
  quantity?: number
  unit?: string
  notes?: string
}

export function SaleForm({
  open,
  onClose,
  onCreated,
  prefill,
  eggOnly = false,
}: {
  open: boolean
  onClose: () => void
  onCreated: (sale: Sale) => void
  prefill?: SalePrefill | null
  eggOnly?: boolean
}) {
  const { state, actions } = useFarm()
  const { toast } = useToast()
  const firstEggUnit = state.eggUnits.find((unit) => unit.active) ?? state.eggUnits[0]
  const firstBatch = state.batches.find((batch) => batchLive(state, batch.id) > 0)

  const [customerId, setCustomerId] = useState("")
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [discount, setDiscount] = useState("0")
  const [amountPaid, setAmountPaid] = useState("")
  const [method, setMethod] = useState("cash")
  const [paymentConfirmed, setPaymentConfirmed] = useState(true)
  const [notes, setNotes] = useState("")
  const [lines, setLines] = useState<Line[]>([
    {
      key: "line-1",
      kind: "egg",
      eggUnitId: firstEggUnit?.id ?? "",
      batchId: "",
      qty: "1",
      unitPrice: String(firstEggUnit?.price ?? ""),
    },
  ])

  useEffect(() => {
    if (!open || !prefill) return
    setCustomerId("")
    setCustomerName(prefill.customerName ?? "")
    setCustomerPhone(prefill.customerPhone ?? "")
    setNotes(prefill.notes ?? "")
    const lowerProduct = (prefill.product ?? "").toLowerCase()
    const isBird =
      !eggOnly &&
      (lowerProduct.includes("bird") ||
        lowerProduct.includes("broiler") ||
        lowerProduct.includes("layer") ||
        lowerProduct.includes("noiler"))
    if (isBird) {
      setLines([
        {
          key: `prefill-${Date.now()}`,
          kind: "bird",
          eggUnitId: "",
          batchId: firstBatch?.id ?? "",
          qty: String(prefill.quantity || 1),
          unitPrice: "",
        },
      ])
    } else {
      const matchedUnit =
        state.eggUnits.find(
          (u) => u.active && prefill.unit && u.unit.toLowerCase() === prefill.unit.toLowerCase().replace(/s$/, "")
        ) ?? firstEggUnit
      setLines([
        {
          key: `prefill-${Date.now()}`,
          kind: "egg",
          eggUnitId: matchedUnit?.id ?? "",
          batchId: "",
          qty: String(prefill.quantity || 1),
          unitPrice: String(matchedUnit?.price ?? ""),
        },
      ])
    }
  }, [open, prefill, firstEggUnit, firstBatch, state.eggUnits, eggOnly])

  useEffect(() => {
    if (!open || !eggOnly) return
    setLines((current) => {
      if (current.every((line) => line.kind === "egg")) return current
      const unit = state.eggUnits.find((entry) => entry.active) ?? state.eggUnits[0]
      return current.map((line) => ({
        ...line,
        kind: "egg" as const,
        eggUnitId: line.eggUnitId || (unit?.id ?? ""),
        batchId: "",
        unitPrice: line.unitPrice || String(unit?.price ?? ""),
      }))
    })
  }, [open, eggOnly, state.eggUnits])

  const subtotal = lines.reduce(
    (sum, line) => sum + (Number(line.qty) || 0) * (Number(line.unitPrice) || 0),
    0
  )
  const total = Math.max(0, subtotal - (Number(discount) || 0))
  const paid = amountPaid === "" ? total : Number(amountPaid) || 0
  const balance = Math.max(0, total - paid)

  const customerOptions = useMemo(
    () =>
      state.customers
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name)),
    [state.customers]
  )

  const updateLine = (key: string, patch: Partial<Line>) => {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...patch } : line))
    )
  }

  const addLine = () => {
    setLines((current) => [
      ...current,
      {
        key: `line-${Date.now()}`,
        kind: "egg",
        eggUnitId: firstEggUnit?.id ?? "",
        batchId: "",
        qty: "1",
        unitPrice: String(firstEggUnit?.price ?? ""),
      },
    ])
  }

  const removeLine = (key: string) => {
    setLines((current) =>
      current.length === 1 ? current : current.filter((line) => line.key !== key)
    )
  }

  const selectCustomer = (value: string) => {
    setCustomerId(value)
    const customer = state.customers.find((entry) => entry.id === value)
    if (customer) {
      setCustomerName(customer.name)
      setCustomerPhone(customer.phone)
    } else {
      setCustomerName("")
      setCustomerPhone("")
    }
  }

  const submit = () => {
    try {
      const items: NewSaleItemInput[] = lines.map((line) => ({
        kind: eggOnly ? "egg" : line.kind,
        eggUnitId:
          (eggOnly ? "egg" : line.kind) === "egg" ? line.eggUnitId : undefined,
        batchId:
          (eggOnly ? "egg" : line.kind) === "bird" ? line.batchId : undefined,
        qty: Number(line.qty),
        unitPrice: Number(line.unitPrice),
      }))
      const sale = actions.recordSale({
        customerId: customerId || undefined,
        customerName,
        customerPhone,
        items,
        discount: Number(discount) || 0,
        amountPaid: paid,
        method: method as "cash" | "bank_transfer" | "pos",
        paymentConfirmed: method === "cash" ? true : paymentConfirmed,
        notes,
      })
      toast({
        title: `Sale ${sale.number} recorded`,
        description:
          method !== "cash" && !paymentConfirmed && paid > 0
            ? "Transfer/POS logged as pending confirmation — confirm once settled."
            : balance > 0
              ? `${naira(balance)} outstanding balance remains.`
              : "Fully paid — receipt ready.",
      })
      setLines([
        {
          key: `line-${Date.now()}`,
          kind: "egg",
          eggUnitId: firstEggUnit?.id ?? "",
          batchId: "",
          qty: "1",
          unitPrice: String(firstEggUnit?.price ?? ""),
        },
      ])
      setCustomerId("")
      setCustomerName("")
      setCustomerPhone("")
      setDiscount("0")
      setAmountPaid("")
      setNotes("")
      onCreated(sale)
    } catch (error) {
      toast({
        title: "Could not record sale",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={eggOnly ? "New egg sale" : "New sale"}
      wide
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <span className="text-stone-500">Total: </span>
            <span className="text-lg font-bold text-stone-900">{naira(total)}</span>
            {balance > 0 && (
              <span className="ml-2 text-xs text-harvest-700">
                {naira(balance)} balance
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={total <= 0 || paid > total}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Complete sale
            </button>
          </div>
        </div>
      }
    >
      <div className="grid gap-4">
        <div className={eggOnly ? "grid gap-3 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-3"}>
          {!eggOnly && (
            <Field label="Customer">
              <SelectInput
                value={customerId}
                onChange={(event) => selectCustomer(event.target.value)}
              >
                <option value="">Walk-in customer</option>
                {customerOptions.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          )}
          <Field label="Name">
            <TextInput
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Customer name"
            />
          </Field>
          <Field label="Phone">
            <TextInput
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
              placeholder="Customer phone number"
            />
          </Field>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-stone-700">Items</p>
            <button
              type="button"
              onClick={addLine}
              className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Add item
            </button>
          </div>
          <div className="space-y-3">
            {lines.map((line) => (
              <div key={line.key} className="rounded-lg border border-stone-200 p-3">
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <Field label="Type">
                      {eggOnly ? (
                        <div className="rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-600">
                          Eggs
                        </div>
                      ) : (
                        <SelectInput
                          value={line.kind}
                          onChange={(event) => {
                            const kind = event.target.value as "egg" | "bird"
                            updateLine(line.key, {
                              kind,
                              unitPrice:
                                kind === "egg" ? String(firstEggUnit?.price ?? "") : "",
                            })
                          }}
                        >
                          <option value="egg">Eggs</option>
                          <option value="bird">Birds</option>
                        </SelectInput>
                      )}
                    </Field>
                  </div>
                  <div className="sm:col-span-4">
                    {line.kind === "egg" ? (
                      <Field label="Pack">
                        <SelectInput
                          value={line.eggUnitId}
                          onChange={(event) => {
                            const unit = state.eggUnits.find(
                              (entry) => entry.id === event.target.value
                            )
                            updateLine(line.key, {
                              eggUnitId: event.target.value,
                              unitPrice: String(unit?.price ?? line.unitPrice),
                            })
                          }}
                        >
                          <option value="">Select pack</option>
                          {state.eggUnits
                            .filter((unit) => unit.active)
                            .map((unit) => (
                              <option key={unit.id} value={unit.id}>
                                {unit.name} · {unit.eggsPerUnit} eggs
                              </option>
                            ))}
                        </SelectInput>
                      </Field>
                    ) : (
                      <Field label="Batch">
                        <SelectInput
                          value={line.batchId}
                          onChange={(event) =>
                            updateLine(line.key, { batchId: event.target.value })
                          }
                        >
                          <option value="">Select batch</option>
                          {state.batches.map((batch) => (
                            <option key={batch.id} value={batch.id}>
                              {batch.name} ({batchLive(state, batch.id)} live)
                            </option>
                          ))}
                        </SelectInput>
                      </Field>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Qty">
                      <TextInput
                        type="number"
                        min={1}
                        value={line.qty}
                        onChange={(event) =>
                          updateLine(line.key, { qty: event.target.value })
                        }
                      />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Unit price (₦)">
                      <TextInput
                        type="number"
                        min={0}
                        value={line.unitPrice}
                        onChange={(event) =>
                          updateLine(line.key, { unitPrice: event.target.value })
                        }
                      />
                    </Field>
                  </div>
                  <div className="flex items-end justify-end sm:col-span-1">
                    <button
                      type="button"
                      aria-label="Remove line"
                      onClick={() => removeLine(line.key)}
                      className="rounded-md p-2 text-stone-400 hover:bg-stone-100 hover:text-danger-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-stone-400">
                  Line total: {naira((Number(line.qty) || 0) * (Number(line.unitPrice) || 0))}
                  {line.kind === "egg" &&
                    " · Egg stock is deducted in individual eggs."}
                  {line.kind === "bird" && line.batchId &&
                    ` · ${batchLive(state, line.batchId)} live in batch.`}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-right text-xs text-stone-500">
            Available egg stock: {eggStock(state).toLocaleString()} eggs
          </p>
        </div>

        <div className={eggOnly ? "grid gap-3 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-3"}>
          {!eggOnly && (
            <Field label="Discount (₦)">
              <TextInput
                type="number"
                min={0}
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
              />
            </Field>
          )}
          <Field label="Amount paid (₦)" hint="Leave blank to mark fully paid.">
            <TextInput
              type="number"
              min={0}
              value={amountPaid}
              onChange={(event) => setAmountPaid(event.target.value)}
            />
          </Field>
          <Field label="Payment method">
            <SelectInput
              value={method}
              onChange={(event) => {
                const nextMethod = event.target.value
                setMethod(nextMethod)
                setPaymentConfirmed(nextMethod !== "bank_transfer")
              }}
            >
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="pos">POS</option>
            </SelectInput>
          </Field>
        </div>

        {(method === "bank_transfer" || method === "pos") && paid > 0 && (
          <label className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-700">
            <input
              type="checkbox"
              checked={paymentConfirmed}
              onChange={(event) => setPaymentConfirmed(event.target.checked)}
            />
            Confirm {method === "bank_transfer" ? "bank transfer" : "POS settlement"} has
            already been received (uncheck if pending confirmation)
          </label>
        )}

        <Field label="Notes">
          <TextArea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={`Sale date defaults to today (${todayISO()}).`}
          />
        </Field>
        <div className="rounded-lg bg-cream-50 px-3 py-2 text-xs text-stone-600">
          Subtotal {naira(subtotal)} · Discount {naira(Number(discount) || 0)} · Total{" "}
          {naira(total)} · Paid {naira(paid)} · Balance {naira(balance)}
        </div>
      </div>
    </Modal>
  )
}
