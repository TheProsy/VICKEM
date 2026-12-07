"use client"

import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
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
import type { Customer, PaymentMethod, Sale } from "@/lib/types"
import {
  completedSales,
  customerStats,
  outstandingTotal,
  saleBalance,
  salePaid,
} from "@/lib/selectors"
import { dateShort, naira } from "@/lib/format"

const TYPES = ["individual", "retailer", "wholesaler", "restaurant"] as const

function emptyForm() {
  return {
    name: "",
    phone: "",
    address: "",
    type: "individual",
    notes: "",
  }
}

export default function CustomersPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Customer | null>(null)
  const [paySale, setPaySale] = useState<Sale | null>(null)
  const [payAmount, setPayAmount] = useState("")
  const [payMethod, setPayMethod] = useState<PaymentMethod>("cash")
  const [payRef, setPayRef] = useState("")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.customers.filter((c) => {
      if (typeFilter !== "all" && c.type !== typeFilter) return false
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.phone.toLowerCase().includes(q) &&
        !c.address.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [state.customers, search, typeFilter])

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "customers.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="Customer records are available to owners, managers and sales officers." />
      </FarmShell>
    )
  }

  const submitCustomerPayment = () => {
    if (!paySale) return
    try {
      actions.recordPayment({
        saleId: paySale.id,
        amount: Number(payAmount),
        method: payMethod,
        status: "confirmed",
        reference: payRef,
      })
      toast({
        title: "Payment recorded",
        description: `${naira(Number(payAmount))} received for ${paySale.number}.`,
      })
      setPaySale(null)
    } catch (error) {
      toast({
        title: "Could not record payment",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const submit = () => {
    try {
      actions.addCustomer({
        name: form.name,
        phone: form.phone,
        address: form.address,
        type: form.type as (typeof TYPES)[number],
        notes: form.notes,
      })
      toast({ title: "Customer added", description: form.name })
      setOpen(false)
      setForm(emptyForm())
    } catch (error) {
      toast({
        title: "Could not add customer",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Customers"
        subtitle="Every buyer, their purchase history and outstanding balance."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
          >
            <Plus className="h-4 w-4" /> Add customer
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Customers" value={state.customers.length} />
        <Stat label="Outstanding across farm" value={naira(outstandingTotal(state))} tone="warn" />
        <Stat
          label="Repeat buyers"
          value={
            state.customers.filter(
              (customer) => customerStats(state, customer.id).count > 1
            ).length
          }
        />
      </div>

      <Card
        title="Customer directory"
        action={
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or phone…"
              className="w-44 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <select
              aria-label="Filter by customer type"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-xs"
            >
              <option value="all">All types</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        }
      >
        <DataTable
          rows={filtered}
          keyOf={(customer) => customer.id}
          empty="No customers match your filter."
          columns={[
            {
              header: "Customer",
              cell: (customer) => (
                <button
                  type="button"
                  onClick={() => setSelected(customer)}
                  className="text-left hover:underline"
                >
                  <p className="font-medium text-forest-800">{customer.name}</p>
                  <p className="text-xs text-stone-400">{customer.phone}</p>
                </button>
              ),
            },
            {
              header: "Type",
              cell: (customer) => <Badge>{customer.type}</Badge>,
            },
            {
              header: "Address",
              cell: (customer) => (
                <span className="text-xs text-stone-500">{customer.address || "—"}</span>
              ),
            },
            {
              header: "Sales",
              align: "right",
              cell: (customer) => customerStats(state, customer.id).count,
            },
            {
              header: "Spent",
              align: "right",
              cell: (customer) => naira(customerStats(state, customer.id).totalSpent),
            },
            {
              header: "Outstanding",
              align: "right",
              cell: (customer) => {
                const outstanding = customerStats(state, customer.id).outstanding
                return (
                  <span
                    className={
                      outstanding > 0
                        ? "font-semibold text-danger-500"
                        : "text-stone-400"
                    }
                  >
                    {naira(outstanding)}
                  </span>
                )
              },
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add customer"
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
              Save customer
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Name">
            <TextInput
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Phone">
              <TextInput
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </Field>
            <Field label="Type">
              <SelectInput
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value })}
              >
                {TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Field label="Address">
            <TextInput
              value={form.address}
              onChange={(event) => setForm({ ...form, address: event.target.value })}
            />
          </Field>
          <Field label="Notes">
            <TextArea
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.name : "Customer profile"}
        wide
      >
        {selected && (() => {
          const stats = customerStats(state, selected.id)
          const sales = completedSales(state).filter(
            (s) => s.customerId === selected.id
          )
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-cream-50 p-3 text-sm">
                <div>
                  <p className="font-medium text-stone-800">{selected.phone}</p>
                  <p className="text-xs text-stone-500">
                    {selected.address || "No address recorded"} · {selected.type}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-stone-500">Outstanding balance</p>
                  <p
                    className={
                      stats.outstanding > 0
                        ? "text-lg font-bold text-danger-500"
                        : "text-lg font-bold text-success-600"
                    }
                  >
                    {naira(stats.outstanding)}
                  </p>
                </div>
              </div>
              <DataTable
                rows={sales}
                keyOf={(s) => s.id}
                compact
                empty="No sales recorded for this customer yet."
                columns={[
                  { header: "Receipt", cell: (s) => s.number },
                  { header: "Date", cell: (s) => dateShort(s.date) },
                  { header: "Total", align: "right", cell: (s) => naira(s.total) },
                  { header: "Paid", align: "right", cell: (s) => naira(salePaid(state, s)) },
                  {
                    header: "Balance",
                    align: "right",
                    cell: (s) => naira(saleBalance(state, s)),
                  },
                  {
                    header: "Action",
                    align: "right",
                    cell: (s) =>
                      saleBalance(state, s) > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setPaySale(s)
                            setPayAmount(String(saleBalance(state, s)))
                            setPayMethod("cash")
                            setPayRef("")
                          }}
                          className="rounded border border-forest-300 px-2 py-1 text-xs font-medium text-forest-700 hover:bg-forest-50"
                        >
                          Add payment
                        </button>
                      ) : (
                        <span className="text-xs text-stone-400">Paid</span>
                      ),
                  },
                ]}
              />
            </div>
          )
        })()}
      </Modal>

      <Modal
        open={Boolean(paySale)}
        onClose={() => setPaySale(null)}
        title={paySale ? `Add payment — ${paySale.number}` : "Add payment"}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPaySale(null)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitCustomerPayment}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Record payment
            </button>
          </div>
        }
      >
        {paySale && (
          <div className="grid gap-3">
            <p className="rounded-md bg-cream-100 px-3 py-2 text-sm">
              Balance due: <strong>{naira(saleBalance(state, paySale))}</strong>
            </p>
            <Field label="Amount (₦)">
              <TextInput
                type="number"
                min={1}
                max={saleBalance(state, paySale)}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
              />
            </Field>
            <Field label="Method">
              <SelectInput
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank transfer</option>
                <option value="pos">POS</option>
              </SelectInput>
            </Field>
            <Field label="Reference">
              <TextInput
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder="Optional receipt or transfer ref"
              />
            </Field>
          </div>
        )}
      </Modal>
    </FarmShell>
  )
}
