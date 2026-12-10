"use client"

import { useState } from "react"
import { Plus, Wheat } from "lucide-react"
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
  feedConsumedBetween,
  feedStockKg,
  lowFeedProducts,
  totalFeedKg,
} from "@/lib/selectors"
import { addDays, dateShort, kg, naira, todayISO } from "@/lib/format"

function purchaseForm(productId = "") {
  return {
    date: todayISO(),
    productId,
    bags: "",
    costPerBag: "",
    supplierId: "",
    paid: true,
    amountPaid: "",
    notes: "",
  }
}

function issueForm(productId = "") {
  return {
    date: todayISO(),
    productId,
    qtyKg: "",
    batchId: "",
    houseId: "",
    reason: "Daily feeding",
  }
}

export default function FeedPage() {
  const { state, session, online, actions } = useFarm()
  const { toast } = useToast()
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [issueOpen, setIssueOpen] = useState(false)
  const [purchase, setPurchase] = useState(purchaseForm())
  const [issue, setIssue] = useState(issueForm())

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "feed.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="Feed records are available to owners, managers, attendants and storekeepers." />
      </FarmShell>
    )
  }

  const low = lowFeedProducts(state)
  const weekStart = addDays(todayISO(), -6)
  const consumedWeek = feedConsumedBetween(state, weekStart, todayISO())

  const savePurchase = () => {
    const product = state.feedProducts.find((item) => item.id === purchase.productId)
    try {
      const total = (Number(purchase.bags) || 0) * (Number(purchase.costPerBag) || 0)
      actions.purchaseFeed({
        date: purchase.date,
        productId: purchase.productId,
        bags: Number(purchase.bags),
        costPerBag: Number(purchase.costPerBag) || 0,
        supplierId: purchase.supplierId || undefined,
        paid: purchase.paid,
        amountPaid: purchase.paid ? total : Number(purchase.amountPaid) || 0,
        notes: purchase.notes,
      })
      toast({
        title: "Feed purchase recorded",
        description: `${purchase.bags} bag(s) of ${product?.name ?? "feed"} added to stock.`,
      })
      setPurchaseOpen(false)
      setPurchase(purchaseForm())
    } catch (error) {
      toast({
        title: "Could not record purchase",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const saveIssue = () => {
    try {
      actions.issueFeed({
        date: issue.date,
        productId: issue.productId,
        qtyKg: Number(issue.qtyKg),
        batchId: issue.batchId || undefined,
        houseId: issue.houseId || undefined,
        reason: issue.reason,
      })
      toast({
        title: online ? "Feed issued" : "Saved offline - pending sync",
        description: online
          ? `${issue.qtyKg} kg issued from stock.`
          : `${issue.qtyKg} kg feed issue queued locally in IndexedDB.`,
      })
      setIssueOpen(false)
      setIssue(issueForm())
    } catch (error) {
      toast({
        title: "Could not issue feed",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Feed Management"
        subtitle="Buy, store and issue feed. One purchase creates one expense — no double counting."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setIssue(issueForm(state.feedProducts[0]?.id ?? ""))
                setIssueOpen(true)
              }}
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Issue feed
            </button>
            <button
              type="button"
              onClick={() => {
                setPurchase(purchaseForm(state.feedProducts[0]?.id ?? ""))
                setPurchaseOpen(true)
              }}
              className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
            >
              <Plus className="h-4 w-4" /> Buy feed
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total feed stock" value={kg(totalFeedKg(state))} />
        <Stat
          label="Low-stock products"
          value={low.length}
          tone={low.length > 0 ? "warn" : "good"}
          hint="At or below reorder level"
        />
        <Stat label="Consumed this week" value={kg(consumedWeek)} />
        <Stat
          label="Purchases logged"
          value={state.feedPurchases.length}
          hint={`${state.feedIssues.length} issuance records`}
        />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {state.feedProducts.map((product) => {
          const stock = feedStockKg(state, product.id)
          const isLow = stock <= Math.max(product.minKg, state.settings.lowFeedKg)
          return (
            <div
              key={product.id}
              className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <Wheat className="h-5 w-5 text-harvest-500" />
                {isLow && <Badge tone="amber">Low</Badge>}
              </div>
              <p className="mt-3 font-medium text-stone-900">{product.name}</p>
              <p className="mt-1 text-2xl font-bold text-stone-900">{kg(stock)}</p>
              <p className="mt-1 text-xs text-stone-400">
                {product.bagSizeKg} kg/bag · reorder at {product.minKg} kg
              </p>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6">
        <Card title="Feed purchases">
          <DataTable
            rows={state.feedPurchases}
            keyOf={(entry) => entry.id}
            empty="No feed purchases yet."
            columns={[
              { header: "Date", cell: (entry) => dateShort(entry.date) },
              {
                header: "Product",
                cell: (entry) =>
                  state.feedProducts.find((product) => product.id === entry.productId)
                    ?.name ?? "—",
              },
              { header: "Bags", align: "right", cell: (entry) => entry.bags },
              { header: "Qty", align: "right", cell: (entry) => kg(entry.qtyKg) },
              {
                header: "Cost/bag",
                align: "right",
                cell: (entry) => naira(entry.costPerBag),
              },
              {
                header: "Total",
                align: "right",
                cell: (entry) => naira(entry.costPerBag * entry.bags),
              },
              {
                header: "Supplier",
                cell: (entry) =>
                  state.suppliers.find((supplier) => supplier.id === entry.supplierId)
                    ?.name ?? "—",
              },
              {
                header: "Paid",
                align: "right",
                cell: (entry) => (
                  <Badge tone={entry.paid ? "green" : "red"}>
                    {entry.paid ? "Paid" : "Unpaid"}
                  </Badge>
                ),
              },
            ]}
          />
        </Card>

        <Card title="Feed issued">
          <DataTable
            rows={state.feedIssues}
            keyOf={(entry) => entry.id}
            empty="No feed issued yet."
            columns={[
              { header: "Date", cell: (entry) => dateShort(entry.date) },
              {
                header: "Product",
                cell: (entry) =>
                  state.feedProducts.find((product) => product.id === entry.productId)
                    ?.name ?? "—",
              },
              { header: "Qty", align: "right", cell: (entry) => kg(entry.qtyKg) },
              {
                header: "Batch",
                cell: (entry) =>
                  state.batches.find((batch) => batch.id === entry.batchId)?.name ?? "—",
              },
              {
                header: "House",
                cell: (entry) =>
                  state.houses.find((house) => house.id === entry.houseId)?.name ?? "—",
              },
              { header: "Reason", cell: (entry) => entry.reason },
              {
                header: "By",
                cell: (entry) => (
                  <span className="text-xs text-stone-500">{entry.issuedBy}</span>
                ),
              },
            ]}
          />
        </Card>
      </div>

      <Modal
        open={purchaseOpen}
        onClose={() => setPurchaseOpen(false)}
        title="Buy feed"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPurchaseOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={savePurchase}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Save purchase
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Feed product">
            <SelectInput
              value={purchase.productId}
              onChange={(event) =>
                setPurchase({ ...purchase, productId: event.target.value })
              }
            >
              <option value="">Select product</option>
              {state.feedProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.bagSizeKg} kg/bag)
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Bags">
              <TextInput
                type="number"
                min={1}
                value={purchase.bags}
                onChange={(event) =>
                  setPurchase({ ...purchase, bags: event.target.value })
                }
              />
            </Field>
            <Field label="Cost per bag (₦)">
              <TextInput
                type="number"
                min={0}
                value={purchase.costPerBag}
                onChange={(event) =>
                  setPurchase({ ...purchase, costPerBag: event.target.value })
                }
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Supplier">
              <SelectInput
                value={purchase.supplierId}
                onChange={(event) =>
                  setPurchase({ ...purchase, supplierId: event.target.value })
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
            <Field label="Date">
              <TextInput
                type="date"
                value={purchase.date}
                onChange={(event) =>
                  setPurchase({ ...purchase, date: event.target.value })
                }
              />
            </Field>
          </div>
          {(() => {
            const chosenProduct = state.feedProducts.find(
              (p) => p.id === purchase.productId
            )
            const bagsNum = Number(purchase.bags) || 0
            const costNum = Number(purchase.costPerBag) || 0
            const totalKg = chosenProduct ? bagsNum * chosenProduct.bagSizeKg : 0
            const totalCost = bagsNum * costNum
            return (
              chosenProduct &&
              bagsNum > 0 && (
                <div className="rounded-md bg-mint-100 px-3 py-2 text-xs text-forest-900">
                  Conversion: {bagsNum} bag(s) × {chosenProduct.bagSizeKg} kg ={" "}
                  <strong>{kg(totalKg)}</strong> · Total cost:{" "}
                  <strong>{naira(totalCost)}</strong>
                </div>
              )
            )
          })()}
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input
              type="checkbox"
              checked={purchase.paid}
              onChange={(event) =>
                setPurchase({ ...purchase, paid: event.target.checked })
              }
            />
            Paid in full now
          </label>
          {!purchase.paid && (
            <Field
              label="Amount paid now (₦)"
              hint="Leave 0 if unpaid; remainder creates a supplier payable."
            >
              <TextInput
                type="number"
                min={0}
                value={purchase.amountPaid}
                onChange={(event) =>
                  setPurchase({ ...purchase, amountPaid: event.target.value })
                }
                placeholder="0"
              />
            </Field>
          )}
          <Field label="Notes">
            <TextArea
              value={purchase.notes}
              onChange={(event) =>
                setPurchase({ ...purchase, notes: event.target.value })
              }
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={issueOpen}
        onClose={() => setIssueOpen(false)}
        title="Issue feed"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIssueOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveIssue}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Issue feed
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Feed product">
            <SelectInput
              value={issue.productId}
              onChange={(event) =>
                setIssue({ ...issue, productId: event.target.value })
              }
            >
              <option value="">Select product</option>
              {state.feedProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} · {kg(feedStockKg(state, product.id))} left
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Quantity (kg)">
              <TextInput
                type="number"
                min={1}
                value={issue.qtyKg}
                onChange={(event) => setIssue({ ...issue, qtyKg: event.target.value })}
              />
            </Field>
            <Field label="Date">
              <TextInput
                type="date"
                value={issue.date}
                onChange={(event) => setIssue({ ...issue, date: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Batch">
            <SelectInput
              value={issue.batchId}
              onChange={(event) => {
                const batch = state.batches.find(
                  (entry) => entry.id === event.target.value
                )
                setIssue({
                  ...issue,
                  batchId: event.target.value,
                  houseId: batch?.houseId ?? issue.houseId,
                })
              }}
            >
              <option value="">—</option>
              {state.batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Reason">
            <TextInput
              value={issue.reason}
              onChange={(event) => setIssue({ ...issue, reason: event.target.value })}
            />
          </Field>
          <p className="text-xs text-stone-400">
            Issues deduct directly from stock. You cannot issue more than is available.
          </p>
        </div>
      </Modal>
    </FarmShell>
  )
}
