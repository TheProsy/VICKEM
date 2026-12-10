"use client"

import { useCallback, useEffect, useState } from "react"
import { KeyRound, Plus } from "lucide-react"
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
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can, ROLE_LABELS } from "@/lib/permissions"
import type { Role, StaffAccount } from "@/lib/types"
import { dateShort, todayISO } from "@/lib/format"

const ROLES: Role[] = ["owner", "manager", "attendant", "storekeeper", "sales"]

function emptyForm() {
  return {
    name: "",
    phone: "",
    role: "attendant",
    hiredOn: todayISO(),
  }
}

function emptyStaffForm() {
  return {
    fullName: "",
    email: "",
    password: "",
    phone: "",
    role: "attendant" as Role,
  }
}

export default function EmployeesPage() {
  const { state, session, actions, supabaseConfigured, cloudStatus } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [staffOpen, setStaffOpen] = useState(false)
  const [staffBusy, setStaffBusy] = useState(false)
  const [staffForm, setStaffForm] = useState(emptyStaffForm())
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([])
  const [staffError, setStaffError] = useState<string | null>(null)
  const isOwner = session?.role === "owner"

  const refreshStaff = useCallback(async () => {
    if (!isOwner || !supabaseConfigured || cloudStatus === "schema_pending") return
    setStaffError(null)
    try {
      const accounts = await actions.listStaffAccounts()
      setStaffAccounts(accounts)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Check your connection."
      setStaffError(message)
      toast({
        title: "Could not load staff logins",
        description: message,
        variant: "destructive",
      })
    }
  }, [actions, cloudStatus, isOwner, supabaseConfigured, toast])

  useEffect(() => {
    void refreshStaff()
  }, [refreshStaff])

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "employees.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="Staff management is available to owners and managers." />
      </FarmShell>
    )
  }

  const active = state.employees.filter((employee) => employee.active).length

  const submit = () => {
    try {
      actions.addEmployee({
        name: form.name,
        phone: form.phone,
        role: form.role as Role,
        hiredOn: form.hiredOn,
        active: true,
      })
      toast({ title: "Employee added", description: form.name })
      setOpen(false)
      setForm(emptyForm())
    } catch (error) {
      toast({
        title: "Could not add employee",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const submitStaff = async () => {
    setStaffBusy(true)
    try {
      const account = await actions.createStaffAccount({
        fullName: staffForm.fullName,
        email: staffForm.email,
        password: staffForm.password,
        role: staffForm.role,
        phone: staffForm.phone,
      })
      actions.addEmployee({
        name: account.fullName,
        phone: account.phone,
        role: account.role,
        hiredOn: todayISO(),
        active: true,
      })
      setStaffAccounts((prev) => [
        ...prev.filter((entry) => entry.id !== account.id),
        account,
      ])
      toast({
        title: "Staff login created",
        description: `${account.fullName} can sign in with ${account.email}.`,
      })
      setStaffError(null)
      setStaffOpen(false)
      setStaffForm(emptyStaffForm())
      await refreshStaff()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Check the details."
      setStaffError(message)
      toast({
        title: "Could not create staff login",
        description: message,
        variant: "destructive",
      })
    } finally {
      setStaffBusy(false)
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Employees"
        subtitle="Staff records and login accounts. Login role changes take effect at next sign-in."
        actions={
          <div className="flex flex-wrap gap-2">
            {isOwner && (
              <button
                type="button"
                onClick={() => setStaffOpen(true)}
                className="inline-flex items-center gap-1 rounded-md border border-forest-700 px-4 py-2 text-sm font-medium text-forest-800 hover:bg-forest-50"
              >
                <KeyRound className="h-4 w-4" /> Add staff login
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
            >
              <Plus className="h-4 w-4" /> Add employee
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Employees" value={state.employees.length} />
        <Stat label="Active" value={active} tone="good" />
        <Stat label="Inactive" value={state.employees.length - active} />
      </div>

      {isOwner && (
        <Card title="Staff login accounts">
          <p className="mb-4 text-sm text-stone-600">
            Create a sign-in for an employee with their name, email, password, and role.
            They sign in at the staff login page with that email and password.
          </p>
          {staffError && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-harvest-50 px-3 py-2 text-xs text-harvest-800">
              <span>{staffError}</span>
              <button
                type="button"
                onClick={() => {
                  void refreshStaff()
                }}
                className="rounded-md border border-harvest-300 px-2 py-1 font-medium hover:bg-harvest-100"
              >
                Try again
              </button>
            </div>
          )}
          {!supabaseConfigured || cloudStatus === "schema_pending" ? (
            <p className="rounded-lg bg-mint-50 px-3 py-2 text-xs text-forest-800">
              Staff logins are not available right now. Please try again later.
            </p>
          ) : (
            <>
              <DataTable
                rows={staffAccounts}
                keyOf={(account) => account.id}
                empty="No staff logins yet. Add one so an employee can sign in."
                columns={[
                  {
                    header: "Name",
                    cell: (account) => (
                      <div>
                        <p className="font-medium text-stone-900">{account.fullName}</p>
                        <p className="text-xs text-stone-400">{account.email}</p>
                      </div>
                    ),
                  },
                  {
                    header: "Role",
                    cell: (account) => (
                      <select
                        aria-label={`Login role for ${account.fullName}`}
                        value={account.role}
                        disabled={account.id === session.userId}
                        onChange={async (event) => {
                          const nextRole = event.target.value as Role
                          try {
                            await actions.updateStaffRole(account.id, nextRole)
                            setStaffAccounts((prev) =>
                              prev.map((entry) =>
                                entry.id === account.id ? { ...entry, role: nextRole } : entry
                              )
                            )
                            toast({
                              title: "Login role updated",
                              description: `${account.fullName} is now ${ROLE_LABELS[nextRole]}. Applies at next sign-in.`,
                            })
                          } catch (error) {
                            toast({
                              title: "Could not update role",
                              description:
                                error instanceof Error ? error.message : "Check your connection.",
                              variant: "destructive",
                            })
                          }
                        }}
                        className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium text-stone-700 disabled:opacity-60"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                    ),
                  },
                  {
                    header: "Status",
                    cell: (account) => (
                      <Badge tone={account.isActive ? "green" : "neutral"}>
                        {account.isActive ? "Active" : "Disabled"}
                      </Badge>
                    ),
                  },
                  {
                    header: "Actions",
                    align: "right",
                    cell: (account) => (
                      <button
                        type="button"
                        disabled={account.id === session.userId}
                        onClick={async () => {
                          try {
                            await actions.setStaffAccountActive(account.id, !account.isActive)
                            setStaffAccounts((prev) =>
                              prev.map((entry) =>
                                entry.id === account.id
                                  ? { ...entry, isActive: !entry.isActive }
                                  : entry
                              )
                            )
                            toast({
                              title: account.isActive ? "Login disabled" : "Login enabled",
                              description: account.fullName,
                            })
                          } catch (error) {
                            toast({
                              title: "Could not update login",
                              description:
                                error instanceof Error ? error.message : "Check your connection.",
                              variant: "destructive",
                            })
                          }
                        }}
                        className="rounded-md border border-stone-300 px-2 py-1 text-xs text-stone-600 hover:bg-stone-50 disabled:opacity-50"
                      >
                        {account.isActive ? "Disable" : "Enable"}
                      </button>
                    ),
                  },
                ]}
              />
            </>
          )}
        </Card>
      )}

      <Card title="Employment records">
        <DataTable
          rows={state.employees}
          keyOf={(employee) => employee.id}
          empty="No employees yet."
          columns={[
            {
              header: "Name",
              cell: (employee) => (
                <div>
                  <p className="font-medium text-stone-900">{employee.name}</p>
                  <p className="text-xs text-stone-400">{employee.phone || "—"}</p>
                </div>
              ),
            },
            {
              header: "Role",
              cell: (employee) => (
                <select
                  aria-label={`Role for ${employee.name}`}
                  value={employee.role}
                  onChange={(event) => {
                    const nextRole = event.target.value as Role
                    actions.updateEmployee(employee.id, { role: nextRole })
                    toast({
                      title: "Role updated",
                      description: `${employee.name} is now ${ROLE_LABELS[nextRole]}.`,
                    })
                  }}
                  className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium text-stone-700"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              ),
            },
            { header: "Hired", cell: (employee) => dateShort(employee.hiredOn) },
            {
              header: "Status",
              cell: (employee) => (
                <Badge tone={employee.active ? "green" : "neutral"}>
                  {employee.active ? "Active" : "Inactive"}
                </Badge>
              ),
            },
            {
              header: "Actions",
              align: "right",
              cell: (employee) => (
                <button
                  type="button"
                  onClick={() => {
                    actions.updateEmployee(employee.id, { active: !employee.active })
                    toast({
                      title: employee.active ? "Employee deactivated" : "Employee reactivated",
                      description: employee.name,
                    })
                  }}
                  className="rounded-md border border-stone-300 px-2 py-1 text-xs text-stone-600 hover:bg-stone-50"
                >
                  {employee.active ? "Deactivate" : "Reactivate"}
                </button>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add employee"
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
              Save employee
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Full name">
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
            <Field label="Role">
              <SelectInput
                value={form.role}
                onChange={(event) => setForm({ ...form, role: event.target.value })}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Field label="Hire date">
            <TextInput
              type="date"
              value={form.hiredOn}
              onChange={(event) => setForm({ ...form, hiredOn: event.target.value })}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={staffOpen}
        onClose={() => {
          if (!staffBusy) setStaffOpen(false)
        }}
        title="Add staff login"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={staffBusy}
              onClick={() => setStaffOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={staffBusy}
              onClick={submitStaff}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {staffBusy ? "Creating…" : "Create login"}
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Full name">
            <TextInput
              value={staffForm.fullName}
              onChange={(event) => setStaffForm({ ...staffForm, fullName: event.target.value })}
            />
          </Field>
          <Field label="Email (used to sign in)">
            <TextInput
              type="email"
              value={staffForm.email}
              onChange={(event) => setStaffForm({ ...staffForm, email: event.target.value })}
            />
          </Field>
          <Field label="Password (min 8 characters)">
            <TextInput
              type="password"
              value={staffForm.password}
              onChange={(event) => setStaffForm({ ...staffForm, password: event.target.value })}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Phone">
              <TextInput
                value={staffForm.phone}
                onChange={(event) => setStaffForm({ ...staffForm, phone: event.target.value })}
              />
            </Field>
            <Field label="Role">
              <SelectInput
                value={staffForm.role}
                onChange={(event) =>
                  setStaffForm({ ...staffForm, role: event.target.value as Role })
                }
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <p className="rounded-lg bg-mint-50 px-3 py-2 text-xs text-forest-800">
            Share the email and password with the employee. They can change the password later
            from the login page. Role changes apply at their next sign-in.
          </p>
        </div>
      </Modal>
    </FarmShell>
  )
}
