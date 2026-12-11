"use client"

import { useState } from "react"
import { Plus, ReceiptText } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import { SaleForm } from "@/components/farm/sale-form"
import { SaleReceipt } from "@/components/farm/sale-receipt"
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
import type { PaymentMethod, Sale } from "@/lib/types"
import {
  completedSales,
  eggStock,
  outstandingTotal,
  paymentsBetween,
  revenueBetween,
  saleBalance,
  salePaid,
  salePaymentStatusLabel,
  salePendingAmount,
  todaySales,
} from "@/lib/selectors"
import { dateShort, naira, startOfMonthISO, todayISO } from "@/lib/format"

export default function SalesPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [saleOpen, setSaleOpen] = useState(false)
  const [receipt, setReceipt] = useState<Sale | null>(null)
  const [paymentFor, setPaymentFor] = useState<Sale | null>(null)
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash")
  const [paymentConfirmed, setPaymentConfirmed] = useState(true)
  const [paymentReference, setPaymentReference] = useState("")
  const [voidFor, setVoidFor] = useState<Sale | null>(null)
  const [voidReason, setVoidReason] = useState("")

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "sales.record") && !can(session.role, "eggs.sell")) {
    return (
      <FarmShell>
        <AccessDenied message="Sales are available to owners, managers, sales officers and farm attendants." />
      </FarmShell>
    )
  }

  const monthStart = startOfMonthISO()
  const revenue = revenueBetween(state, monthStart, todayISO())
  const collected = paymentsBetween(state, monthStart, todayISO())
  const outstanding = outstandingTotal(state)
  const canVoid = can(session.role, "sales.admin")
  const eggOnly = !can(session.role, "sales.record")
  const visibleSales = eggOnly
    ? state.sales.filter((sale) => sale.items.some((item) => item.kind === "egg"))
    : state.sales

  const openPayment = (sale: Sale) => {
    setPaymentFor(sale)
    setPaymentAmount(String(saleBalance(state, sale)))
    setPaymentMethod("cash")
    setPaymentConfirmed(true)
    setPaymentReference("")
  }

  const submitPayment = () => {
    if (!paymentFor) return
    try {
      actions.recordPayment({
        saleId: paymentFor.id,
        amount: Number(paymentAmount),
        method: paymentMethod,
        status: paymentMethod === "cash" || paymentConfirmed ? "confirmed" : "pending",
        reference: paymentReference,
      })
      toast({
        title:
          paymentMethod !== "cash" && !paymentConfirmed
            ? "Pending transfer logged"
            : "Payment recorded",
        description: `${naira(Number(paymentAmount))} logged for ${paymentFor.number}.`,
      })
      setPaymentFor(null)
    } catch (error) {
      toast({
        title: "Could not record payment",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const submitVoid = () => {
    if (!voidFor) return
    try {
      actions.voidSale(voidFor.id, voidReason)
      toast({
        title: "Sale voided",
        description: `${voidFor.number} reversed. Stock and balances were restored.`,
      })
      setVoidFor(null)
      setVoidReason("")
    } catch (error) {
      toast({
        title: "Could not void sale",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <div className={receipt ? "print:hidden" : undefined}>
        <PageHeader
        title={eggOnly ? "Egg Sales" : "Sales & Payments"}
        subtitle={
          eggOnly
            ? "Record egg sales and issue receipts. Payments follow-up and voiding stay with the farm office."
            : "Record egg and bird sales, track balances and issue receipts."
        }
        actions={
          <button
            type="button"
            onClick={() => setSaleOpen(true)}
            className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
          >
            <Plus className="h-4 w-4" /> {eggOnly ? "Sell eggs" : "New sale"}
          </button>
        }
      />

      {eggOnly ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <Stat
            label="Egg stock available"
            value={`${eggStock(state).toLocaleString()} eggs`}
            hint="Deducted per egg when a sale is recorded"
          />
          <Stat
            label="Egg sales recorded"
            value={visibleSales.length}
            hint="Receipts saved on this workspace"
          />
        </div>
      ) : (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Sales today" value={naira(todaySales(state))} />
          <Stat
            label="Revenue this month"
            value={naira(revenue)}
            hint={`${naira(collected)} actually collected`}
            tone="good"
          />
          <Stat
            label="Outstanding balances"
            value={naira(outstanding)}
            tone={outstanding > 0 ? "warn" : "good"}
          />
          <Stat
            label="Completed sales"
            value={completedSales(state).length}
            hint={`${state.payments.length} payments logged`}
          />
        </div>
      )}

      <Card
        title={eggOnly ? "Egg sales" : "Sales"}
        action={
          <span className="text-xs text-stone-400">
            {eggOnly ? "Prices can be edited on each sale" : "Price list is managed in Settings"}
          </span>
        }
      >
        <DataTable
          rows={visibleSales}
          keyOf={(sale) => sale.id}
          empty="No sales yet. Record your first sale."
          columns={[
            {
              header: "Receipt",
              cell: (sale) => (
                <button
                  type="button"
                  onClick={() => setReceipt(sale)}
                  className="inline-flex items-center gap-1 font-medium text-forest-700 hover:underline"
                >
                  <ReceiptText className="h-3.5 w-3.5" /> {sale.number}
                </button>
              ),
            },
            { header: "Date", cell: (sale) => dateShort(sale.date) },
            {
              header: "Customer",
              cell: (sale) => (
                <div>
                  <p>{sale.customerName || "Walk-in"}</p>
                  {sale.customerPhone && (
                    <p className="text-xs text-stone-400">{sale.customerPhone}</p>
                  )}
                </div>
              ),
            },
            {
              header: "Items",
              cell: (sale) => (
                <span className="text-xs text-stone-500">
                  {(eggOnly
                    ? sale.items.filter((item) => item.kind === "egg")
                    : sale.items
                  )
                    .map((item) => `${item.qty}× ${item.description}`)
                    .join(", ")}
                </span>
              ),
            },
            { header: "Total", align: "right", cell: (sale) => naira(sale.total) },
            ...(eggOnly
              ? []
              : [
                  {
                    header: "Paid",
                    align: "right" as const,
                    cell: (sale: Sale) => naira(salePaid(state, sale)),
                  },
                  {
                    header: "Balance",
                    align: "right" as const,
                    cell: (sale: Sale) => {
                      const balance = saleBalance(state, sale)
                      return (
                        <span
                          className={
                            balance > 0
                              ? "font-semibold text-danger-500"
                              : "text-success-600"
                          }
                        >
                          {naira(balance)}
                        </span>
                      )
                    },
                  },
                ]),
            {
              header: "Status",
              align: "center",
              cell: (sale) => {
                const label = salePaymentStatusLabel(state, sale)
                const pending = salePendingAmount(state, sale)
                const tone =
                  label === "Voided"
                    ? "red"
                    : label === "Paid"
                      ? "green"
                      : label === "Partially paid"
                        ? "amber"
                        : "neutral"
                return (
                  <div className="flex flex-col items-center gap-1">
                    <Badge tone={tone}>{label}</Badge>
                    {pending > 0 && (
                      <Badge tone="amber">Pending {naira(pending)}</Badge>
                    )}
                  </div>
                )
              },
            },
            ...(eggOnly
              ? []
              : [
                  {
                    header: "Actions",
                    align: "right" as const,
                    cell: (sale: Sale) => (
                      <div className="flex flex-wrap justify-end gap-1">
                        {sale.status === "completed" &&
                          sale.initialPaymentStatus === "pending" &&
                          canVoid && (
                            <button
                              type="button"
                              onClick={() => {
                                actions.confirmSaleInitialPayment(sale.id)
                                toast({
                                  title: "Transfer confirmed",
                                  description: `${sale.number} initial payment confirmed.`,
                                })
                              }}
                              className="rounded-md bg-harvest-500 px-2 py-1 text-xs font-medium text-white hover:bg-harvest-600"
                            >
                              Confirm transfer
                            </button>
                          )}
                        {sale.status === "completed" &&
                          saleBalance(state, sale) > 0 && (
                            <button
                              type="button"
                              onClick={() => openPayment(sale)}
                              className="rounded-md border border-forest-300 px-2 py-1 text-xs font-medium text-forest-700 hover:bg-forest-50"
                            >
                              Payment
                            </button>
                          )}
                        {canVoid && sale.status === "completed" && (
                          <button
                            type="button"
                            onClick={() => {
                              setVoidFor(sale)
                              setVoidReason("")
                            }}
                            className="rounded-md border border-stone-300 px-2 py-1 text-xs text-stone-600 hover:bg-stone-50"
                          >
                            Void
                          </button>
                        )}
                      </div>
                    ),
                  },
                ]),
          ]}
        />
      </Card>

      {!eggOnly && (
        <div className="mt-6">
          <Card title="Payments">
          <DataTable
            rows={state.payments}
            keyOf={(payment) => payment.id}
            empty="No additional payments yet."
            columns={[
              { header: "Date", cell: (payment) => dateShort(payment.date) },
              {
                header: "Receipt",
                cell: (payment) =>
                  state.sales.find((sale) => sale.id === payment.saleId)?.number ?? "—",
              },
              { header: "Amount", align: "right", cell: (payment) => naira(payment.amount) },
              {
                header: "Method",
                cell: (payment) => (
                  <div className="flex items-center gap-1">
                    <Badge>{payment.method.replace("_", " ")}</Badge>
                    {payment.status === "pending" && (
                      <Badge tone="amber">Pending</Badge>
                    )}
                  </div>
                ),
              },
              { header: "Reference", cell: (payment) => payment.reference || "—" },
              { header: "Received by", cell: (payment) => payment.receivedBy },
              {
                header: "Confirm",
                align: "right",
                cell: (payment) =>
                  payment.status === "pending" && canVoid ? (
                    <button
                      type="button"
                      onClick={() => {
                        actions.confirmPayment(payment.id)
                        toast({ title: "Payment confirmed" })
                      }}
                      className="rounded-md bg-harvest-500 px-2 py-1 text-xs font-medium text-white"
                    >
                      Confirm
                    </button>
                  ) : (
                    <span className="text-xs text-stone-400">Confirmed</span>
                  ),
              },
            ]}
          />
        </Card>
        </div>
      )}
      </div>

      <SaleForm
        open={saleOpen}
        onClose={() => setSaleOpen(false)}
        eggOnly={eggOnly}
        onCreated={(sale) => {
          setSaleOpen(false)
          setReceipt(sale)
        }}
      />

      {receipt && <SaleReceipt sale={receipt} onClose={() => setReceipt(null)} />}

      <Modal
        open={Boolean(paymentFor)}
        onClose={() => setPaymentFor(null)}
        title={paymentFor ? `Record payment — ${paymentFor.number}` : "Record payment"}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPaymentFor(null)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitPayment}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Record payment
            </button>
          </div>
        }
      >
        {paymentFor && (
          <div className="grid gap-3">
            <p className="rounded-md bg-cream-100 px-3 py-2 text-sm">
              Balance due:{" "}
              <span className="font-semibold">
                {naira(saleBalance(state, paymentFor))}
              </span>
            </p>
            <Field label="Amount (₦)">
              <TextInput
                type="number"
                min={1}
                max={saleBalance(state, paymentFor)}
                value={paymentAmount}
                onChange={(event) => setPaymentAmount(event.target.value)}
              />
            </Field>
            <Field label="Method">
              <SelectInput
                value={paymentMethod}
                onChange={(event) => {
                  const m = event.target.value as PaymentMethod
                  setPaymentMethod(m)
                  setPaymentConfirmed(m !== "bank_transfer")
                }}
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank transfer</option>
                <option value="pos">POS</option>
              </SelectInput>
            </Field>
            {(paymentMethod === "bank_transfer" || paymentMethod === "pos") && (
              <label className="flex items-center gap-2 text-xs text-stone-700">
                <input
                  type="checkbox"
                  checked={paymentConfirmed}
                  onChange={(event) => setPaymentConfirmed(event.target.checked)}
                />
                Confirm settlement received (uncheck if transfer is still pending)
              </label>
            )}
            <Field label="Reference">
              <TextInput
                value={paymentReference}
                onChange={(event) => setPaymentReference(event.target.value)}
                placeholder="Bank reference or POS slip"
              />
            </Field>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(voidFor)}
        onClose={() => setVoidFor(null)}
        title={voidFor ? `Void ${voidFor.number}` : "Void sale"}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVoidFor(null)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitVoid}
              className="rounded-md bg-danger-500 px-4 py-2 text-sm font-medium text-white"
            >
              Void sale
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <p className="text-sm text-stone-600">
            Voiding reverses the stock deduction and cancels any remaining balance.
            The receipt stays in history for audit purposes.
          </p>
          <Field label="Reason">
            <TextInput
              value={voidReason}
              onChange={(event) => setVoidReason(event.target.value)}
              placeholder="e.g. Wrong quantity recorded"
            />
          </Field>
        </div>
      </Modal>
    </FarmShell>
  )
}
