"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Plus, Receipt, Search, Users, X } from "lucide-react"
import { useFarm } from "@/lib/store"
import { naira } from "@/lib/format"
import type { Role } from "@/lib/types"

interface NavShortcut {
  href: string
  label: string
  roles: Role[]
}

export function CommandPalette({
  open,
  onClose,
  navItems,
  onOpenQuickLog,
}: {
  open: boolean
  onClose: () => void
  navItems: NavShortcut[]
  onOpenQuickLog: () => void
}) {
  const { state, session } = useFarm()
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (open) {
      setQuery("")
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  if (!open || !session) return null

  const q = query.trim().toLowerCase()
  const pages = navItems
    .filter((i) => i.roles.includes(session.role))
    .filter((i) => !q || i.label.toLowerCase().includes(q) || i.href.toLowerCase().includes(q))
    .slice(0, 6)

  const sales = q
    ? state.sales
        .filter(
          (s) =>
            s.number.toLowerCase().includes(q) ||
            s.customerName.toLowerCase().includes(q) ||
            s.customerPhone.includes(q)
        )
        .slice(0, 4)
    : []

  const customers = q
    ? state.customers
        .filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
        .slice(0, 4)
    : []

  const go = (href: string) => {
    onClose()
    router.push(href)
  }

  return (
    <div
      className="fixed inset-0 z-[85] flex animate-fade-in items-start justify-center bg-black/50 p-4 pt-16 sm:pt-24 print:hidden"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-lg animate-pop-in overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-stone-200 px-4 py-3">
          <Search className="h-4 w-4 text-stone-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose()
              if (e.key === "Enter" && pages[0]) go(pages[0].href)
            }}
            placeholder="Jump to page, receipt (VF-...), customer or phone…"
            className="flex-1 text-sm text-stone-900 outline-none placeholder:text-stone-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-stone-400 hover:bg-stone-100"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 text-sm">
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenQuickLog()
            }}
            className="mb-2 flex w-full items-center justify-between rounded-xl bg-mint-50 px-3 py-2.5 text-left font-medium text-forest-900 hover:bg-mint-100"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4 text-forest-700" /> Quick Coop Log (Eggs / Feed / Mortality)
            </span>
            <span className="text-xs text-forest-700">2 taps</span>
          </button>

          {pages.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Pages
              </p>
              {pages.map((page) => (
                <button
                  key={page.href}
                  type="button"
                  onClick={() => go(page.href)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-stone-700 hover:bg-stone-100"
                >
                  <span>{page.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-stone-400" />
                </button>
              ))}
            </div>
          )}

          {sales.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Matching Receipts
              </p>
              {sales.map((sale) => (
                <button
                  key={sale.id}
                  type="button"
                  onClick={() => go("/sales")}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-stone-700 hover:bg-stone-100"
                >
                  <span className="inline-flex items-center gap-2">
                    <Receipt className="h-3.5 w-3.5 text-forest-700" />
                    <span>
                      {sale.number} · {sale.customerName}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">{naira(sale.total)}</span>
                </button>
              ))}
            </div>
          )}

          {customers.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Customers
              </p>
              {customers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  onClick={() => go("/customers")}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-stone-700 hover:bg-stone-100"
                >
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-forest-700" />
                    <span>{customer.name}</span>
                  </span>
                  <span className="text-xs text-stone-400">{customer.phone}</span>
                </button>
              ))}
            </div>
          )}

          {pages.length === 0 && sales.length === 0 && customers.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-stone-400">
              No matching pages, receipts, or customers found.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
