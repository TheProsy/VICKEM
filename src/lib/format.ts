export const todayISO = () => new Date().toISOString().slice(0, 10)

export function naira(amount: number): string {
  return `₦${Number(amount || 0).toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  })}`
}

export function kg(value: number): string {
  return `${Number(value || 0).toLocaleString("en-NG", {
    maximumFractionDigits: 1,
  })} kg`
}

export function dateShort(value: string): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function dateTime(value: string): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function daysSince(value: string): number {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 0
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000))
}

export function addDays(value: string, days: number): string {
  const date = new Date(value)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export function startOfWeekISO(): string {
  const date = new Date()
  const day = date.getDay()
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1))
  return date.toISOString().slice(0, 10)
}

export function startOfMonthISO(): string {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`
}

export function withinRange(value: string, from: string, to: string): boolean {
  return value >= from && value <= to
}

export function pct(value: number, total: number): number {
  if (!total) return 0
  return Math.round((value / total) * 1000) / 10
}
