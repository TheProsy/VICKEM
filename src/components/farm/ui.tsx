"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-stone-900 sm:text-3xl">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function Card({
  title,
  action,
  children,
  className,
}: {
  title?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-[box-shadow,border-color] duration-200 hover:border-stone-300 hover:shadow-md",
        className
      )}
    >
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && (
            <h2 className="font-display text-lg font-semibold text-stone-900">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

const statTones: Record<string, string> = {
  default: "text-stone-900",
  good: "text-success-600",
  warn: "text-harvest-600",
  bad: "text-danger-500",
}

export function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string
  value: React.ReactNode
  hint?: string
  tone?: keyof typeof statTones
}) {
  return (
    <div className="card-3d animate-rise-in rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-stone-500">{label}</p>
      <p className={cn("mt-2 break-words text-2xl font-bold", statTones[tone])}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
    </div>
  )
}

const badgeTones: Record<string, string> = {
  neutral: "bg-stone-100 text-stone-600",
  green: "bg-forest-100 text-forest-800",
  amber: "bg-harvest-100 text-harvest-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof badgeTones
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        badgeTones[tone]
      )}
    >
      {children}
    </span>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
  wide?: boolean
}) {
  React.useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex animate-fade-in items-start justify-center overflow-y-auto bg-black/50 p-4 sm:items-center"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "my-4 flex max-h-[90vh] w-full animate-pop-in flex-col rounded-xl bg-white shadow-2xl sm:my-8",
          wide ? "max-w-3xl" : "max-w-md"
        )}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <h2 className="font-display text-lg font-semibold sm:text-xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-stone-100 px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-400">{hint}</span>}
    </label>
  )
}

const inputClass =
  "min-h-[44px] sm:min-h-[38px] w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-base sm:text-sm shadow-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"

export function TextInput(
  props: React.InputHTMLAttributes<HTMLInputElement>
): React.ReactElement {
  const { className, ...rest } = props
  return <input className={cn(inputClass, className)} {...rest} />
}

export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
): React.ReactElement {
  const { className, ...rest } = props
  return <textarea className={cn(inputClass, "min-h-[72px]", className)} {...rest} />
}

export function SelectInput(
  props: React.SelectHTMLAttributes<HTMLSelectElement>
): React.ReactElement {
  const { className, children, ...rest } = props
  return (
    <select className={cn(inputClass, className)} {...rest}>
      {children}
    </select>
  )
}

export interface Column<T> {
  header: string
  cell: (row: T) => React.ReactNode
  align?: "left" | "right" | "center"
  className?: string
}

export function DataTable<T>({
  columns,
  rows,
  keyOf,
  empty = "No records yet.",
  compact,
}: {
  columns: Column<T>[]
  rows: T[]
  keyOf: (row: T, index: number) => string
  empty?: string
  compact?: boolean
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-stone-200 p-8 text-center text-sm text-stone-400">
        {empty}
      </div>
    )
  }

  return (
    <>
      {/* Mobile stacked cards (< 640px) */}
      <div className="space-y-3 sm:hidden">
        {rows.map((row, rowIndex) => (
          <div
            key={keyOf(row, rowIndex)}
            className="animate-rise-in rounded-xl border border-stone-200 bg-cream-50/40 p-3.5 text-sm"
            style={{ animationDelay: `${Math.min(rowIndex, 8) * 30}ms` }}
          >
            <dl className="space-y-2">
              {columns.map((column, columnIndex) => (
                <div
                  key={columnIndex}
                  className="flex items-start justify-between gap-3 border-b border-stone-100 pb-1.5 last:border-0 last:pb-0"
                >
                  <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-stone-400">
                    {column.header}
                  </dt>
                  <dd
                    className={cn(
                      "min-w-0 text-right",
                      column.align === "right" && "tabular-nums",
                      column.className
                    )}
                  >
                    {column.cell(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {/* Tablet & desktop table (>= 640px) */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
              {columns.map((column, index) => (
                <th
                  key={index}
                  className={cn(
                    "px-2 py-2 font-semibold",
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center"
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={keyOf(row, rowIndex)}
                className="animate-rise-in border-b border-stone-100 last:border-0 hover:bg-cream-50"
                style={{ animationDelay: `${Math.min(rowIndex, 8) * 30}ms` }}
              >
                {columns.map((column, columnIndex) => (
                  <td
                    key={columnIndex}
                    className={cn(
                      compact ? "px-2 py-2" : "px-2 py-3",
                      column.align === "right" && "text-right tabular-nums",
                      column.align === "center" && "text-center",
                      column.className
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export function Progress({ value, max }: { value: number; max: number }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          percent < 25 ? "bg-danger-500" : percent < 60 ? "bg-harvest-500" : "bg-forest-600"
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

export function BarChart({
  data,
  color = "bg-forest-500",
  formatValue,
}: {
  data: Array<{ label: string; value: number }>
  color?: string
  formatValue?: (value: number) => string
}) {
  const max = Math.max(1, ...data.map((entry) => entry.value))
  return (
    <div className="flex h-44 items-end gap-2">
      {data.map((entry, index) => (
        <div key={index} className="flex flex-1 flex-col items-center gap-1">
          <span className="text-[10px] font-medium text-stone-500">
            {formatValue ? formatValue(entry.value) : entry.value}
          </span>
          <div className="flex h-28 w-full items-end">
            <div
              className={cn("animate-bar-grow w-full rounded-t transition-[height] duration-500 ease-out", color)}
              style={{
                height: `${Math.max(4, (entry.value / max) * 100)}%`,
                animationDelay: `${index * 50}ms`,
              }}
            />
          </div>
          <span className="text-[10px] text-stone-400">{entry.label}</span>
        </div>
      ))}
    </div>
  )
}

export function Toolbar({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-center gap-2", className)}>
      {children}
    </div>
  )
}

export function AccessDenied({ message }: { message?: string }) {
  return (
    <Card title="Access denied">
      <p className="text-sm text-stone-600">
        {message ??
          "Your role does not have permission to view this page. Contact the farm owner if you believe this is a mistake."}
      </p>
    </Card>
  )
}

export function LoadingBlock() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-400">
      Loading…
    </div>
  )
}
