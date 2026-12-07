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
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can, ROLE_LABELS } from "@/lib/permissions"
import type { Role } from "@/lib/types"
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

export default function EmployeesPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm())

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

  return (
    <FarmShell>
      <PageHeader
        title="Employees"
        subtitle="Staff records and access roles. Role changes take effect at next sign-in."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
          >
            <Plus className="h-4 w-4" /> Add employee
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Employees" value={state.employees.length} />
        <Stat label="Active" value={active} tone="good" />
        <Stat label="Inactive" value={state.employees.length - active} />
      </div>

      <Card title="Staff directory">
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
    </FarmShell>
  )
}
