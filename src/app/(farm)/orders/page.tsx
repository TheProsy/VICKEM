"use client"

import { useMemo, useState } from "react"
import { ArrowRight, Inbox, MessageCircle, Phone } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import { SaleForm, type SalePrefill } from "@/components/farm/sale-form"
import { SaleReceipt } from "@/components/farm/sale-receipt"
import {
  AccessDenied,
  Badge,
  Card,
  DataTable,
  PageHeader,
  Stat,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can } from "@/lib/permissions"
import type { Order, OrderStatus, Sale } from "@/lib/types"
import { dateShort, dateTime } from "@/lib/format"

const STATUSES: OrderStatus[] = [
  "new",
  "contacted",
  "awaiting_customer",
  "confirmed",
  "closed",
  "spam",
]

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "New",
  contacted: "Contacted",
  awaiting_customer: "Awaiting customer",
  confirmed: "Confirmed",
  fulfilled: "Fulfilled",
  closed: "Closed",
  spam: "Spam",
  cancelled: "Cancelled",
}

const TONE: Record<OrderStatus, "neutral" | "blue" | "amber" | "green" | "red"> = {
  new: "amber",
  contacted: "blue",
  awaiting_customer: "amber",
  confirmed: "green",
  fulfilled: "green",
  closed: "neutral",
  spam: "red",
  cancelled: "red",
}

export default function OrdersPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [filter, setFilter] = useState<OrderStatus | "all">("new")
  const [search, setSearch] = useState("")
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({})
  const [convertingOrder, setConvertingOrder] = useState<Order | null>(null)
  const [receipt, setReceipt] = useState<Sale | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false
      if (
        q &&
        !order.name.toLowerCase().includes(q) &&
        !order.phone.toLowerCase().includes(q) &&
        !order.ref.toLowerCase().includes(q) &&
        !order.product.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [state.orders, filter, search])

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "orders.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="The enquiry inbox is available to owners, managers and sales officers." />
      </FarmShell>
    )
  }

  const canConvert = can(session.role, "sales.record")
  const counts = STATUSES.map((status) => ({
    status,
    count: state.orders.filter((order) => order.status === status).length,
  }))

  const prefill: SalePrefill | null = convertingOrder
    ? {
        customerName: convertingOrder.name,
        customerPhone: convertingOrder.phone,
        product: convertingOrder.product,
        quantity: convertingOrder.quantity,
        unit: convertingOrder.unit,
        notes: `From enquiry ${convertingOrder.ref}`,
      }
    : null

  return (
    <FarmShell>
      <div className={receipt ? "print:hidden" : undefined}>
        <PageHeader
        title="Enquiry & Order Inbox"
        subtitle="Website enquiries are requests until staff confirm availability, pricing and fulfilment."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {counts.map((entry) => (
          <Stat
            key={entry.status}
            label={STATUS_LABELS[entry.status]}
            value={entry.count}
            tone={entry.status === "new" && entry.count > 0 ? "warn" : "default"}
          />
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={
              filter === "all"
                ? "rounded-full bg-forest-700 px-3 py-1 text-xs font-medium text-white"
                : "rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-600"
            }
          >
            All ({state.orders.length})
          </button>
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={
                filter === status
                  ? "rounded-full bg-forest-700 px-3 py-1 text-xs font-medium text-white"
                  : "rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-600"
              }
            >
              {STATUS_LABELS[status]}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, phone or ref…"
          className="w-56 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs"
        />
      </div>

      <div className="space-y-4">
        {filtered.length === 0 && (
          <Card>
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Inbox className="h-8 w-8 text-stone-300" />
              <p className="text-sm text-stone-500">
                No {filter === "all" ? "" : STATUS_LABELS[filter].toLowerCase()} enquiries right now.
              </p>
            </div>
          </Card>
        )}
        {filtered.map((order) => {
          const digits = order.phone.replace(/[^\d]/g, "")
          const waHref = `https://wa.me/${digits.startsWith("0") ? `234${digits.slice(1)}` : digits}?text=${encodeURIComponent(`Hello ${order.name}, regarding your VICKEM Farms Ltd enquiry (${order.ref}) for ${order.quantity} ${order.unit} of ${order.product}: `)}`
          return (
            <Card key={order.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-stone-900">{order.ref}</p>
                    <Badge tone={TONE[order.status]}>{STATUS_LABELS[order.status]}</Badge>
                    {order.convertedSaleId && <Badge tone="green">Converted to sale</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    {order.name} · {order.phone}
                    {order.email ? ` · ${order.email}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-stone-400">
                    Received {dateShort(order.createdAt.slice(0, 10))} · prefers{" "}
                    {order.preference}
                    {order.assignee ? ` · Assigned to ${order.assignee}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${order.phone}`}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-forest-300 bg-forest-50 px-2.5 py-1 text-xs font-medium text-forest-800 hover:bg-forest-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                  <select
                    aria-label="Assign staff"
                    value={order.assignee ?? ""}
                    onChange={(event) => {
                      actions.assignOrder(order.id, event.target.value)
                      toast({ title: "Assignee updated" })
                    }}
                    className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {state.employees
                      .filter((emp) => emp.active)
                      .map((emp) => (
                        <option key={emp.id} value={emp.name}>
                          {emp.name}
                        </option>
                      ))}
                  </select>
                  <select
                    aria-label="Update enquiry status"
                    value={order.status}
                    onChange={(event) => {
                      actions.setOrderStatus(
                        order.id,
                        event.target.value as OrderStatus
                      )
                      toast({
                        title: "Enquiry updated",
                        description: `${order.ref} marked ${STATUS_LABELS[event.target.value as OrderStatus]}.`,
                      })
                    }}
                    className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                  {canConvert && !order.convertedSaleId && order.status !== "spam" && (
                    <button
                      type="button"
                      onClick={() => setConvertingOrder(order)}
                      className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-3 py-1 text-xs font-medium text-white hover:bg-forest-600"
                    >
                      Convert to sale <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-4 rounded-lg bg-cream-50 p-3 text-sm">
                <p className="font-medium text-stone-800">
                  {order.quantity} {order.unit} of {order.product}
                </p>
                {order.message && (
                  <p className="mt-1 text-stone-500">“{order.message}”</p>
                )}
              </div>
              <div className="mt-3 space-y-2 border-t border-stone-100 pt-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteDraft[order.id] ?? ""}
                    onChange={(event) =>
                      setNoteDraft({ ...noteDraft, [order.id]: event.target.value })
                    }
                    placeholder="Add a follow-up note (call summary, price quoted…)"
                    className="flex-1 rounded-md border border-stone-300 px-2.5 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const text = (noteDraft[order.id] ?? "").trim()
                      if (!text) return
                      actions.addOrderNote(order.id, text)
                      setNoteDraft({ ...noteDraft, [order.id]: "" })
                      toast({ title: "Follow-up note added" })
                    }}
                    className="rounded-md border border-stone-300 px-3 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    Log note
                  </button>
                </div>
                {(order.followUps ?? []).length > 0 && (
                  <ul className="space-y-1 text-xs text-stone-500">
                    {(order.followUps ?? []).map((f) => (
                      <li key={f.id}>
                        <span className="font-medium text-stone-700">{f.by}:</span>{" "}
                        {f.note}{" "}
                        <span className="text-stone-400">({dateTime(f.at)})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-6">
        <Card title="All enquiries">
          <DataTable
            rows={state.orders}
            keyOf={(order) => order.id}
            empty="No enquiries received yet."
            columns={[
              { header: "Ref", cell: (order) => order.ref },
              { header: "Customer", cell: (order) => order.name },
              { header: "Product", cell: (order) => order.product },
              {
                header: "Qty",
                align: "right",
                cell: (order) => `${order.quantity} ${order.unit}`,
              },
              {
                header: "Assignee",
                cell: (order) => order.assignee || "—",
              },
              {
                header: "Status",
                align: "right",
                cell: (order) => (
                  <Badge tone={TONE[order.status]}>{STATUS_LABELS[order.status]}</Badge>
                ),
              },
            ]}
          />
        </Card>
      </div>
      </div>

      <SaleForm
        open={Boolean(convertingOrder)}
        onClose={() => setConvertingOrder(null)}
        prefill={prefill}
        onCreated={(sale) => {
          if (convertingOrder) {
            actions.markOrderConverted(convertingOrder.id, sale.id)
          }
          setConvertingOrder(null)
          setReceipt(sale)
        }}
      />

      {receipt && <SaleReceipt sale={receipt} onClose={() => setReceipt(null)} />}
    </FarmShell>
  )
}
