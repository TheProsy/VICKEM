"use client"

import { useState } from "react"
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
import { purchaseBalance, purchasePaid, supplierStats } from "@/lib/selectors"
import type { PaymentMethod, Purchase } from "@/lib/types"
import { dateShort, naira } from "@/lib/format"

function emptyForm() {
  return { name: "", phone: "", address: "", products: "", notes: "" }
}

export default function SuppliersPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [payPurchase, setPayPurchase] = useState<Purchase | null>(null)
  const [payAmount, setPayAmount] = useState("")
  const [payMethod, setPayMethod] = useState<PaymentMethod>("bank_transfer")
  const [payRef, setPayRef] = useState("")

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "suppliers.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="Supplier records are available to owners, managers and storekeepers." />
      </FarmShell>
    )
  }

  const unpaid = state.purchases.reduce(
    (sum, purchase) => sum + purchaseBalance(state, purchase),
    0
  )

  const submitSupplierPayment = () => {
    if (!payPurchase) return
    try {
      actions.recordSupplierPayment({
        purchaseId: payPurchase.id,
        amount: Number(payAmount),
        method: payMethod,
        reference: payRef,
      })
      toast({
        title: "Supplier payment recorded",
        description: `${naira(Number(payAmount))} paid towards ${payPurchase.ref}.`,
      })
      setPayPurchase(null)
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
      actions.addSupplier({
        name: form.name,
        phone: form.phone,
        address: form.address,
        products: form.products,
        notes: form.notes,
      })
      toast({ title: "Supplier added", description: form.name })
      setOpen(false)
      setForm(emptyForm())
    } catch (error) {
      toast({
        title: "Could not add supplier",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Suppliers"
        subtitle="Chick, feed and medication suppliers with purchase history."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
          >
            <Plus className="h-4 w-4" /> Add supplier
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Suppliers" value={state.suppliers.length} />
        <Stat label="Purchases logged" value={state.purchases.length} />
        <Stat
          label="Unpaid purchases"
          value={naira(unpaid)}
          tone={unpaid > 0 ? "warn" : "good"}
        />
      </div>

      <Card title="Supplier directory">
        <DataTable
          rows={state.suppliers}
          keyOf={(supplier) => supplier.id}
          empty="No suppliers yet."
          columns={[
            {
              header: "Supplier",
              cell: (supplier) => (
                <div>
                  <p className="font-medium text-stone-900">{supplier.name}</p>
                  <p className="text-xs text-stone-400">{supplier.phone}</p>
                </div>
              ),
            },
            { header: "Products", cell: (supplier) => supplier.products || "—" },
            {
              header: "Address",
              cell: (supplier) => (
                <span className="text-xs text-stone-500">{supplier.address || "—"}</span>
              ),
            },
            {
              header: "Purchases",
              align: "right",
              cell: (supplier) => supplierStats(state, supplier.id).count,
            },
            {
              header: "Total value",
              align: "right",
              cell: (supplier) => naira(supplierStats(state, supplier.id).total),
            },
            {
              header: "Unpaid",
              align: "right",
              cell: (supplier) => {
                const amount = supplierStats(state, supplier.id).unpaid
                return (
                  <span className={amount > 0 ? "font-semibold text-danger-500" : ""}>
                    {naira(amount)}
                  </span>
                )
              },
            },
          ]}
        />
      </Card>

      <div className="mt-6">
        <Card title="Purchases & payables">
          <DataTable
            rows={state.purchases}
            keyOf={(purchase) => purchase.id}
            empty="No purchases logged yet."
            columns={[
              { header: "Ref", cell: (p) => p.ref },
              { header: "Date", cell: (p) => dateShort(p.date) },
              {
                header: "Supplier",
                cell: (p) =>
                  state.suppliers.find((s) => s.id === p.supplierId)?.name ?? "—",
              },
              { header: "Description", cell: (p) => p.description },
              { header: "Total", align: "right", cell: (p) => naira(p.total) },
              {
                header: "Paid",
                align: "right",
                cell: (p) => naira(purchasePaid(state, p)),
              },
              {
                header: "Balance",
                align: "right",
                cell: (p) => {
                  const bal = purchaseBalance(state, p)
                  return (
                    <span className={bal > 0 ? "font-semibold text-danger-500" : "text-success-600"}>
                      {naira(bal)}
                    </span>
                  )
                },
              },
              {
                header: "Status",
                align: "center",
                cell: (p) => {
                  const bal = purchaseBalance(state, p)
                  const paid = purchasePaid(state, p)
                  return (
                    <Badge tone={bal <= 0 ? "green" : paid > 0 ? "amber" : "red"}>
                      {bal <= 0 ? "Paid" : paid > 0 ? "Partial" : "Unpaid"}
                    </Badge>
                  )
                },
              },
              {
                header: "Action",
                align: "right",
                cell: (p) =>
                  purchaseBalance(state, p) > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPayPurchase(p)
                        setPayAmount(String(purchaseBalance(state, p)))
                        setPayMethod("bank_transfer")
                        setPayRef("")
                      }}
                      className="rounded-md border border-forest-300 px-2 py-1 text-xs font-medium text-forest-700 hover:bg-forest-50"
                    >
                      Pay
                    </button>
                  ) : (
                    <span className="text-xs text-stone-400">Settled</span>
                  ),
              },
            ]}
          />
        </Card>
      </div>

      <Modal
        open={Boolean(payPurchase)}
        onClose={() => setPayPurchase(null)}
        title={payPurchase ? `Pay supplier — ${payPurchase.ref}` : "Pay supplier"}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPayPurchase(null)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitSupplierPayment}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Record payment
            </button>
          </div>
        }
      >
        {payPurchase && (
          <div className="grid gap-3">
            <p className="rounded-md bg-cream-100 px-3 py-2 text-sm">
              Remaining payable:{" "}
              <strong>{naira(purchaseBalance(state, payPurchase))}</strong>
            </p>
            <Field label="Amount (₦)">
              <TextInput
                type="number"
                min={1}
                max={purchaseBalance(state, payPurchase)}
                value={payAmount}
                onChange={(event) => setPayAmount(event.target.value)}
              />
            </Field>
            <Field label="Method">
              <SelectInput
                value={payMethod}
                onChange={(event) => setPayMethod(event.target.value as PaymentMethod)}
              >
                <option value="bank_transfer">Bank transfer</option>
                <option value="cash">Cash</option>
                <option value="pos">POS</option>
              </SelectInput>
            </Field>
            <Field label="Reference">
              <TextInput
                value={payRef}
                onChange={(event) => setPayRef(event.target.value)}
                placeholder="Transfer or receipt reference"
              />
            </Field>
          </div>
        )}
      </Modal>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add supplier"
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
              Save supplier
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
            <Field label="Address">
              <TextInput
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Products supplied">
            <TextInput
              value={form.products}
              onChange={(event) => setForm({ ...form, products: event.target.value })}
              placeholder="e.g. Day-old chicks, layer mash"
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
    </FarmShell>
  )
}
