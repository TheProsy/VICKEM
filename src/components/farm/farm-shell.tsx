"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  AlertTriangle,
  BarChart3,
  Box,
  Building2,
  CalendarCheck,
  Clock,
  DollarSign,
  Egg,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Skull,
  Stethoscope,
  Users,
  Wheat,
  Wifi,
  WifiOff,
  X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useFarm } from "@/lib/store"
import { can, ROLE_HOME, ROLE_LABELS } from "@/lib/permissions"
import { syncAttentionCount, syncPendingCount } from "@/lib/selectors"
import type { Role } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Backdrop3D } from "@/components/public/chicken-icons"
import { CommandPalette } from "./command-palette"
import { QuickLogSheet } from "./quick-log-sheet"
import { SyncCentreModal } from "./sync-centre"

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  roles: Role[]
}

const ALL_ROLES: Role[] = ["owner", "manager", "attendant", "storekeeper", "sales"]

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["owner", "manager"] },
  { href: "/today", label: "Today's Tasks", icon: CalendarCheck, roles: ALL_ROLES },
  { href: "/flocks", label: "Flock Management", icon: Egg, roles: ["owner", "manager", "attendant"] },
  { href: "/eggs", label: "Egg Production", icon: Egg, roles: ["owner", "manager", "attendant"] },
  { href: "/feed", label: "Feed Management", icon: Wheat, roles: ["owner", "manager", "attendant", "storekeeper"] },
  { href: "/health", label: "Health & Medication", icon: Stethoscope, roles: ["owner", "manager", "attendant"] },
  { href: "/mortality", label: "Mortality Records", icon: Skull, roles: ["owner", "manager", "attendant"] },
  { href: "/inventory", label: "Inventory", icon: Box, roles: ["owner", "manager", "attendant", "storekeeper"] },
  { href: "/sales", label: "Sales & Orders", icon: ShoppingBag, roles: ["owner", "manager", "sales", "attendant"] },
  { href: "/orders", label: "Order Inbox", icon: Inbox, roles: ["owner", "manager", "sales"] },
  { href: "/expenses", label: "Expenses", icon: DollarSign, roles: ["owner", "manager", "storekeeper"] },
  { href: "/customers", label: "Customers", icon: Users, roles: ["owner", "manager", "sales"] },
  { href: "/suppliers", label: "Suppliers", icon: Building2, roles: ["owner", "manager", "storekeeper"] },
  { href: "/employees", label: "Employees", icon: Users, roles: ["owner", "manager"] },
  { href: "/reports", label: "Reports", icon: BarChart3, roles: ["owner", "manager", "storekeeper", "sales"] },
  { href: "/activity", label: "Activity Logs", icon: Clock, roles: ["owner", "manager"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["owner"] },
]

export function FarmShell({ children }: { children: React.ReactNode }) {
  const { state, session, ready, online, syncing, cloudStatus, actions } = useFarm()
  const pathname = usePathname()
  const router = useRouter()
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [syncOpen, setSyncOpen] = React.useState(false)
  const [quickOpen, setQuickOpen] = React.useState(false)
  const [quickLogOpen, setQuickLogOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  React.useEffect(() => {
    if (ready && !session) router.replace("/login")
  }, [ready, session, router])

  React.useEffect(() => {
    setDrawerOpen(false)
    setQuickOpen(false)
  }, [pathname])

  if (!ready || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50 text-sm text-stone-500">
        Loading VICKEM Farms…
      </div>
    )
  }

  const items = NAV.filter((item) => item.roles.includes(session.role))
  const pending = syncPendingCount(state)
  const attention = syncAttentionCount(state)
  const home = ROLE_HOME[session.role]

  const quickActions = [
    { href: "/eggs", label: "Record eggs", allowed: can(session.role, "eggs.record") },
    { href: "/mortality", label: "Record mortality", allowed: can(session.role, "mortality.record") },
    { href: "/feed", label: "Issue feed", allowed: can(session.role, "feed.manage") },
    {
      href: "/sales",
      label: can(session.role, "sales.record") ? "New sale" : "Sell eggs",
      allowed:
        can(session.role, "sales.record") || can(session.role, "eggs.sell"),
    },
    { href: "/expenses", label: "Add expense", allowed: can(session.role, "expenses.record") },
  ].filter((entry) => entry.allowed)

  const nav = (
    <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
      {items.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm text-stone-300 transition-colors duration-150 hover:bg-white/10 hover:text-white lg:min-h-0",
              active && "bg-forest-700 text-white"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )

  const brand = (
    <Link href={home} className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-cream-50">
      <Image
        src="/icons/vicfarm-icon.png"
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 rounded-lg object-cover"
        aria-hidden="true"
      />
      <span>VICKEM Farms</span>
    </Link>
  )

  return (
    <div className="min-h-screen bg-cream-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-forest-800 bg-charcoal-900 lg:flex print:hidden">
        <div className="flex h-16 items-center justify-between px-4">{brand}</div>
        {nav}
        <div className="border-t border-white/10 p-4 text-xs text-stone-400">
          <p className="truncate text-stone-300">{session.name}</p>
          <p className="capitalize">{ROLE_LABELS[session.role]}</p>
          <div className="mt-3 flex items-center justify-between">
            <Link href="/" className="hover:text-white">
              Public site
            </Link>
            <button
              type="button"
              onClick={() => {
                actions.logout()
                router.replace("/login")
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative flex h-full w-72 animate-drawer-in flex-col bg-charcoal-900">
            <div className="flex h-16 items-center justify-between px-4">
              {brand}
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="rounded-md p-1 text-stone-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            <div className="border-t border-white/10 p-4 text-xs text-stone-400">
              <p className="truncate text-stone-300">{session.name}</p>
              <p>{ROLE_LABELS[session.role]}</p>
              <button
                type="button"
                onClick={() => {
                  actions.logout()
                  router.replace("/login")
                }}
                className="mt-3 inline-flex items-center gap-1 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="relative min-h-screen overflow-x-clip lg:pl-64 print:pl-0">
        <Backdrop3D
          variant="workspace"
          className="fixed inset-0 z-0 lg:left-64 print:hidden"
        />
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-4 backdrop-blur lg:px-8 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="rounded-md p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-sm font-medium text-stone-500 sm:block">
              {state.settings.farmName} Farm Manager
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search workspace"
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs text-stone-500 hover:bg-stone-100"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded bg-white px-1 text-[10px] text-stone-400 md:inline">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setQuickLogOpen(true)}
              className="hidden items-center gap-1 rounded-md bg-forest-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-forest-700 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" /> Coop log
            </button>
            {quickActions.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setQuickOpen((open) => !open)}
                  className="inline-flex items-center gap-1 rounded-md border border-forest-200 bg-forest-50 px-2.5 py-1 text-xs font-medium text-forest-800 hover:bg-forest-100"
                >
                  <Plus className="h-3.5 w-3.5" /> Quick add
                </button>
                {quickOpen && (
                  <div className="absolute right-0 mt-1 w-44 origin-top-right animate-pop-in rounded-lg border border-stone-200 bg-white p-1 shadow-lg">
                    {quickActions.map((qa) => (
                      <Link
                        key={qa.href}
                        href={qa.href}
                        onClick={() => setQuickOpen(false)}
                        className="block rounded-md px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
                      >
                        {qa.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSyncOpen(true)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                syncing
                  ? "bg-blue-100 text-blue-800"
                  : attention > 0
                    ? "bg-red-100 text-red-800"
                    : !online
                      ? "bg-harvest-100 text-harvest-800"
                      : "bg-forest-100 text-forest-800"
              )}
            >
              {syncing ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Syncing</span>
                </>
              ) : attention > 0 ? (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Action required ({attention})</span>
                </>
              ) : !online ? (
                <>
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Offline{pending > 0 ? ` (${pending})` : ""}</span>
                </>
              ) : (
                <>
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Online{pending > 0 ? ` · ${pending} pending` : ""}</span>
                </>
              )}
            </button>

            {pending > 0 && online && (
              <button
                type="button"
                onClick={actions.syncNow}
                className="inline-flex items-center gap-1 rounded-md bg-harvest-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-harvest-600"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Sync {pending}
              </button>
            )}

            {session.mode !== "supabase" && (
              <select
                value={session.role}
                aria-label="Switch local role"
                onChange={(event) =>
                  actions.login(session.name, event.target.value as Role)
                }
                className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs text-stone-600"
              >
                {(Object.keys(ROLE_LABELS) as Role[]).map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            )}
          </div>
        </header>

        <div
          className={cn(
            "relative z-20 border-b px-4 py-1.5 text-[11px] lg:px-8 print:hidden",
            session.mode === "supabase" && cloudStatus === "connected"
              ? "border-forest-200 bg-mint-50 text-forest-800"
              : "border-harvest-200 bg-harvest-50 text-harvest-800"
          )}
        >
          {session.mode === "supabase" && cloudStatus === "connected" ? (
            <>
              Online — changes save automatically. Signed in as{" "}
              <strong>{session.email ?? session.name}</strong> ({ROLE_LABELS[session.role]}).
            </>
          ) : cloudStatus === "schema_pending" ? (
            <>Online sync is still being set up. Your records are safe on this device.</>
          ) : (
            <>
              Offline mode — records are saved on this device. Sign in with a staff account for
              online sync.
            </>
          )}
        </div>

        <main key={pathname} className="relative z-10 animate-fade-up p-4 pb-24 lg:p-8 lg:pb-8 print:p-0">{children}</main>

        <button
          type="button"
          onClick={() => setQuickLogOpen(true)}
          aria-label="Quick coop log"
          className="fixed bottom-[72px] right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-forest-800 text-white shadow-xl hover:bg-forest-700 sm:hidden print:hidden"
        >
          <Plus className="h-5 w-5" />
        </button>

        {/* Mobile thumb-zone bottom bar */}
        <nav
          aria-label="Quick mobile navigation"
          className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-stone-200 bg-white/95 px-2 py-1.5 backdrop-blur lg:hidden print:hidden"
        >
          {items.slice(0, 4).map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors duration-150",
                  active
                    ? "bg-forest-50 text-forest-800"
                    : "text-stone-500 hover:text-stone-800"
                )}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[68px] truncate">
                  {item.label.split(" ")[0]}
                </span>
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setSyncOpen(true)}
            className={cn(
              "flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium",
              attention > 0
                ? "text-red-700"
                : pending > 0
                  ? "text-harvest-700"
                  : "text-stone-500"
            )}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Sync{pending > 0 ? ` (${pending})` : ""}</span>
          </button>
        </nav>
      </div>
      <SyncCentreModal open={syncOpen} onClose={() => setSyncOpen(false)} />
      <QuickLogSheet open={quickLogOpen} onClose={() => setQuickLogOpen(false)} />
      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        navItems={NAV}
        onOpenQuickLog={() => setQuickLogOpen(true)}
      />
    </div>
  )
}
