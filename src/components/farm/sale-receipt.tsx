"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { createPortal } from "react-dom"
import { Check, Copy, MessageCircle, Printer, Receipt, X } from "lucide-react"
import { useFarm } from "@/lib/store"
import type { Sale } from "@/lib/types"
import { dateTime, naira } from "@/lib/format"
import { salePaid, salePaymentStatusLabel, salePendingAmount } from "@/lib/selectors"
import { cn } from "@/lib/utils"

export function SaleReceipt({
  sale,
  onClose,
}: {
  sale: Sale
  onClose: () => void
}) {
  const { state } = useFarm()
  const [mounted, setMounted] = useState(false)
  const [format, setFormat] = useState<"standard" | "thermal">("standard")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const paid = salePaid(state, sale)
  const pending = salePendingAmount(state, sale)
  const balance = Math.max(0, sale.total - paid)
  const statusLabel = salePaymentStatusLabel(state, sale)

  const linesText = sale.items
    .map((item) => `• ${item.description}: ${item.qty} × ${naira(item.unitPrice)} = ${naira(item.lineTotal)}`)
    .join("\n")
  const plainReceiptText = `${state.settings.farmName} (${state.settings.rcNumber ?? "RC 1445968"})\nReceipt ${sale.number}\nDate: ${dateTime(sale.date)}\nCustomer: ${sale.customerName || "Walk-in"}\n\n${linesText}\n\nTotal: ${naira(sale.total)}\nConfirmed Paid: ${naira(paid)}\nBalance Due: ${naira(balance)}\nStatus: ${statusLabel}\n\nThank you for buying from ${state.settings.farmName}.`
  const whatsappMessage = encodeURIComponent(plainReceiptText)
  const digits = sale.customerPhone.replace(/[^\d]/g, "")
  const waTarget = digits
    ? `https://wa.me/${digits.startsWith("0") ? `234${digits.slice(1)}` : digits}?text=${whatsappMessage}`
    : `https://wa.me/?text=${whatsappMessage}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainReceiptText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore clipboard denial */
    }
  }

  return createPortal(
    <div
      data-print-receipt="true"
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:items-center print:static print:inset-auto print:block print:overflow-visible print:bg-white print:p-0"
      onMouseDown={onClose}
    >
      <div
        data-thermal={format === "thermal" ? "true" : "false"}
        className={cn(
          "my-8 w-full rounded-xl bg-white p-5 shadow-2xl transition-all print:mx-auto print:my-0 print:rounded-none print:shadow-none",
          format === "thermal"
            ? "max-w-[310px] font-mono text-[12px] print:w-[76mm] print:max-w-[76mm] print:border-0 print:p-1 print:text-[11px]"
            : "max-w-sm print:w-full print:max-w-sm print:border print:border-stone-200 print:p-6"
        )}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50 p-1 text-xs print:hidden">
          <button
            type="button"
            onClick={() => setFormat("standard")}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 font-medium transition-colors",
              format === "standard" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
            )}
          >
            <Printer className="h-3.5 w-3.5" /> Standard / PDF
          </button>
          <button
            type="button"
            onClick={() => setFormat("thermal")}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 font-medium transition-colors",
              format === "thermal" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
            )}
          >
            <Receipt className="h-3.5 w-3.5" /> 80mm POS
          </button>
        </div>

        <div className="flex items-start justify-between">
          <div className="flex items-start gap-2.5">
            <Image
              src="/icons/vicfarm-icon.png"
              alt=""
              width={36}
              height={36}
              className="mt-0.5 h-9 w-9 rounded-lg object-cover print:h-7 print:w-7"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-forest-900">
                {state.settings.farmName}
              </h2>
              <p className="text-xs text-stone-500">
                {state.settings.address}, {state.settings.city} · {state.settings.phone}
                {state.settings.showRcNumber !== false && state.settings.rcNumber
                  ? ` · ${state.settings.rcNumber}`
                  : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close receipt"
            onClick={onClose}
            className="rounded-md p-1 text-stone-400 hover:bg-stone-100 print:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 border-y border-dashed border-stone-300 py-3 text-xs">
          <div className="flex justify-between">
            <span className="text-stone-500">Receipt</span>
            <span className="font-semibold">{sale.number}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-stone-500">Date</span>
            <span>{dateTime(sale.date)}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-stone-500">Customer</span>
            <span>{sale.customerName || "Walk-in"}</span>
          </div>
          {sale.customerPhone && (
            <div className="mt-1 flex justify-between">
              <span className="text-stone-500">Phone</span>
              <span>{sale.customerPhone}</span>
            </div>
          )}
          <div className="mt-1 flex justify-between">
            <span className="text-stone-500">Cashier</span>
            <span>{sale.recordedBy}</span>
          </div>
        </div>

        {sale.status === "voided" && (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-700">
            VOIDED — {sale.voidReason}
          </div>
        )}

        <table className="mt-4 w-full text-xs">
          <thead>
            <tr className="border-b border-stone-200 text-stone-500">
              <th className="py-1 text-left font-medium">Item</th>
              <th className="py-1 text-right font-medium">Qty</th>
              <th className="py-1 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item) => (
              <tr key={item.id} className="border-b border-stone-100">
                <td className="py-2 pr-2">
                  <p className="font-medium text-stone-800">{item.description}</p>
                  <p className="text-[11px] text-stone-400">
                    @ {naira(item.unitPrice)} / {item.unit}
                  </p>
                </td>
                <td className="py-2 text-right tabular-nums">{item.qty}</td>
                <td className="py-2 text-right font-medium tabular-nums">
                  {naira(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 space-y-1 border-t border-dashed border-stone-300 pt-3 text-sm">
          <div className="flex justify-between text-xs text-stone-500">
            <span>Subtotal</span>
            <span className="tabular-nums">{naira(sale.subtotal)}</span>
          </div>
          {sale.discount > 0 && (
            <div className="flex justify-between text-xs text-stone-500">
              <span>Discount</span>
              <span className="tabular-nums">-{naira(sale.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-stone-900">
            <span>Total</span>
            <span className="tabular-nums">{naira(sale.total)}</span>
          </div>
          <div className="flex justify-between text-xs text-stone-600">
            <span>Confirmed Paid</span>
            <span className="tabular-nums">{naira(paid)}</span>
          </div>
          {pending > 0 && (
            <div className="flex justify-between text-xs font-medium text-harvest-700">
              <span>Pending Transfer Confirmation</span>
              <span className="tabular-nums">{naira(pending)}</span>
            </div>
          )}
          <div className="flex justify-between text-xs">
            <span className="text-stone-500">Balance Due</span>
            <span className="font-semibold tabular-nums">
              {naira(balance)}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-stone-500">Status</span>
            <span className="font-semibold">{statusLabel}</span>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-stone-400">
          Thank you for buying from {state.settings.farmName}.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-md bg-forest-700 px-3 py-2 text-sm font-medium text-white hover:bg-forest-600"
          >
            <Printer className="h-4 w-4" /> Print {format === "thermal" ? "POS" : "/ PDF"}
          </button>
          <a
            href={waTarget}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-md border border-forest-300 bg-forest-50 px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-100"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-700 hover:bg-stone-50"
            title="Copy receipt summary"
          >
            {copied ? <Check className="h-4 w-4 text-forest-700" /> : <Copy className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-700 hover:bg-stone-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
