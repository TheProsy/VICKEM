import type { Role } from "./types"

export type Permission =
  | "dashboard.full"
  | "flock.manage"
  | "eggs.record"
  | "eggs.sell"
  | "feed.manage"
  | "health.manage"
  | "mortality.record"
  | "inventory.manage"
  | "sales.record"
  | "sales.admin"
  | "expenses.record"
  | "finances.view"
  | "customers.manage"
  | "suppliers.manage"
  | "employees.manage"
  | "reports.view"
  | "reports.finance"
  | "settings.manage"
  | "activity.view"
  | "orders.manage"
  | "tasks.view"

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: [
    "dashboard.full",
    "flock.manage",
    "eggs.record",
    "feed.manage",
    "health.manage",
    "mortality.record",
    "inventory.manage",
    "sales.record",
    "sales.admin",
    "expenses.record",
    "finances.view",
    "customers.manage",
    "suppliers.manage",
    "employees.manage",
    "reports.view",
    "reports.finance",
    "settings.manage",
    "activity.view",
    "orders.manage",
    "tasks.view",
  ],
  manager: [
    "dashboard.full",
    "flock.manage",
    "eggs.record",
    "feed.manage",
    "health.manage",
    "mortality.record",
    "inventory.manage",
    "sales.record",
    "sales.admin",
    "expenses.record",
    "finances.view",
    "customers.manage",
    "suppliers.manage",
    "employees.manage",
    "reports.view",
    "reports.finance",
    "activity.view",
    "orders.manage",
    "tasks.view",
  ],
  attendant: [
    "eggs.record",
    "eggs.sell",
    "feed.manage",
    "health.manage",
    "mortality.record",
    "inventory.manage",
    "tasks.view",
  ],
  storekeeper: [
    "feed.manage",
    "inventory.manage",
    "suppliers.manage",
    "expenses.record",
    "reports.view",
    "tasks.view",
  ],
  sales: [
    "sales.record",
    "sales.admin",
    "customers.manage",
    "reports.view",
    "tasks.view",
  ],
}

export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false
  return ROLE_PERMISSIONS[role].includes(permission)
}

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Owner / Admin",
  manager: "Farm Manager",
  attendant: "Farm Attendant",
  storekeeper: "Storekeeper",
  sales: "Sales Officer",
}

export const ROLE_HOME: Record<Role, string> = {
  owner: "/dashboard",
  manager: "/dashboard",
  attendant: "/today",
  storekeeper: "/inventory",
  sales: "/sales",
}
