"use client"

import { useMemo, useState } from "react"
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
import type { ExpenseCategory } from "@/lib/types"
import {
  expenseByCategory,
  expensesBetween,
  todayExpenses,
} from "@/lib/selectors"
import { dateShort, naira, startOfMonthISO, todayISO } from "@/lib/format"

const CATEGORIES: ExpenseCategory[] = [
  "feed",
  "medication",
  "bird_purchase",
  "transport",
  "staff",
  "utilities",
  "repairs",
  "packaging",
  "other",
]

const CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  feed: "Feed",
  medication: "Medication",
  bird_purchase: "Bird purchase",
  transport: "Transport",
  staff: "Staff",
  utilities: "Utilities",
  repairs: "Repairs",
  packaging: "Packaging",
  other: "Other",
}

function emptyForm() {
  return {
    date: todayISO(),
    category: "feed",
    description: "",
    amount: "",
    method: "cash",
    payee: "",
    batchId: "",
    notes: "",
  }
}

export default function ExpensesPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [search, setSearch] = useState("")
  const [catFilter, setCatFilter] = useState<string>("all")

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.expenses.filter((exp) => {
      if (catFilter !== "all" && exp.category !== catFilter) return false
      if (
        q &&
        !exp.description.toLowerCase().includes(q) &&
        !exp.payee.toLowerCase().includes(q) &&
        !exp.ref.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [state.expenses, search, catFilter])

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "expenses.record")) {
    return (
      <FarmShell>
        <AccessDenied message="Expenses are available to owners, managers and storekeepers." />
      </FarmShell>
    )
  }

  const monthStart = startOfMonthISO()
  const monthTotal = expensesBetween(state, monthStart, todayISO())
  const byCategory = expenseByCategory(state)
  const largest = byCategory[0]

  const submit = () => {
    try {
      actions.addExpense({
        date: form.date,
        category: form.category as ExpenseCategory,
        description: form.description,
        amount: Number(form.amount),
        method: form.method as "cash" | "bank_transfer" | "pos",
        payee: form.payee,
        batchId: form.batchId || undefined,
        notes: form.notes,
      })
      toast({
        title: "Expense recorded",
        description: `${naira(Number(form.amount))} — ${form.description}`,
      })
      setOpen(false)
      setForm(emptyForm())
    } catch (error) {
      toast({
        title: "Could not record expense",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Expenses"
        subtitle="All farm spending in one ledger. Feed purchases and bird purchases are logged automatically."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
          >
            <Plus className="h-4 w-4" /> Add expense
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Spent this month" value={naira(monthTotal)} tone="warn" />
        <Stat label="Spent today" value={naira(todayExpenses(state))} />
        <Stat
          label="Largest category"
          value={largest ? CATEGORY_LABEL[largest.category as ExpenseCategory] ?? largest.category : "—"}
          hint={largest ? naira(largest.amount) : "No expenses yet"}
        />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card title="By category" className="lg:col-span-1">
          <ul className="space-y-2 text-sm">
            {byCategory.map((entry) => (
              <li key={entry.category} className="flex items-center justify-between">
                <span className="capitalize text-stone-600">
                  {CATEGORY_LABEL[entry.category as ExpenseCategory] ?? entry.category}
                </span>
                <span className="font-medium">{naira(entry.amount)}</span>
              </li>
            ))}
            {byCategory.length === 0 && (
              <li className="text-sm text-stone-400">No expenses recorded yet.</li>
            )}
          </ul>
        </Card>

        <Card
          title="Expense ledger"
          className="lg:col-span-2"
          action={
            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search description or payee…"
                className="w-40 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs"
              />
              <select
                aria-label="Filter by category"
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs"
              >
                <option value="all">All categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABEL[cat]}
                  </option>
                ))}
              </select>
            </div>
          }
        >
          <DataTable
            rows={filteredExpenses}
            keyOf={(expense) => expense.id}
            empty="No expenses match the selected filters."
            columns={[
              { header: "Date", cell: (expense) => dateShort(expense.date) },
              {
                header: "Category",
                cell: (expense) => (
                  <Badge>{CATEGORY_LABEL[expense.category]}</Badge>
                ),
              },
              { header: "Description", cell: (expense) => expense.description },
              { header: "Payee", cell: (expense) => expense.payee || "—" },
              {
                header: "Amount",
                align: "right",
                cell: (expense) => naira(expense.amount),
              },
              {
                header: "Method",
                cell: (expense) => (
                  <span className="text-xs capitalize text-stone-500">
                    {expense.method.replace("_", " ")}
                  </span>
                ),
              },
              {
                header: "Source",
                cell: (expense) =>
                  expense.sourceType ? (
                    <Badge tone="blue">Auto</Badge>
                  ) : (
                    <span className="text-xs text-stone-400">Manual</span>
                  ),
              },
            ]}
          />
        </Card>
      </div>

      <div className="mt-6">
        <Card title="Purchases">
          <DataTable
            rows={state.purchases}
            keyOf={(purchase) => purchase.id}
            empty="No purchases recorded yet."
            columns={[
              { header: "Ref", cell: (purchase) => purchase.ref },
              { header: "Date", cell: (purchase) => dateShort(purchase.date) },
              {
                header: "Type",
                cell: (purchase) => <Badge>{purchase.type}</Badge>,
              },
              { header: "Description", cell: (purchase) => purchase.description },
              {
                header: "Supplier",
                cell: (purchase) =>
                  state.suppliers.find((supplier) => supplier.id === purchase.supplierId)
                    ?.name ?? "—",
              },
              {
                header: "Total",
                align: "right",
                cell: (purchase) => naira(purchase.total),
              },
              {
                header: "Paid",
                align: "right",
                cell: (purchase) => (
                  <Badge tone={purchase.paid ? "green" : "red"}>
                    {purchase.paid ? "Paid" : "Unpaid"}
                  </Badge>
                ),
              },
            ]}
          />
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add expense"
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
              Save expense
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date">
              <TextInput
                type="date"
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
              />
            </Field>
            <Field label="Category">
              <SelectInput
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABEL[category]}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Field label="Description">
            <TextInput
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="e.g. Diesel for generator"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Amount (₦)">
              <TextInput
                type="number"
                min={1}
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
              />
            </Field>
            <Field label="Method">
              <SelectInput
                value={form.method}
                onChange={(event) => setForm({ ...form, method: event.target.value })}
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank transfer</option>
                <option value="pos">POS</option>
              </SelectInput>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Payee">
              <TextInput
                value={form.payee}
                onChange={(event) => setForm({ ...form, payee: event.target.value })}
              />
            </Field>
            <Field label="Batch (optional)">
              <SelectInput
                value={form.batchId}
                onChange={(event) => setForm({ ...form, batchId: event.target.value })}
              >
                <option value="">—</option>
                {state.batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <Field label="Notes">
            <TextArea
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
          </Field>
          <p className="rounded-md bg-harvest-50 px-3 py-2 text-xs text-harvest-800">
            Do not re-enter feed or bird purchases here — those are recorded
            automatically from Feed and Flock pages.
          </p>
        </div>
      </Modal>
    </FarmShell>
  )
}
