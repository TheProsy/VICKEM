"use client"

import { useState } from "react"
import { Plus, Syringe } from "lucide-react"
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
import { dueVaccinations } from "@/lib/selectors"
import { dateShort, naira, todayISO } from "@/lib/format"

const KIND_LABEL: Record<string, string> = {
  treatment: "Treatment",
  observation: "Observation",
  checkup: "Check-up",
  vet_visit: "Vet visit",
}

function emptyHealth() {
  return {
    date: todayISO(),
    batchId: "",
    kind: "observation",
    title: "",
    description: "",
    medication: "",
    dosage: "",
    cost: "",
    vet: "",
  }
}

function emptyVaccine() {
  return {
    batchId: "",
    vaccine: "",
    scheduledDate: todayISO(),
    notes: "",
  }
}

export default function HealthPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [healthOpen, setHealthOpen] = useState(false)
  const [vaccineOpen, setVaccineOpen] = useState(false)
  const [health, setHealth] = useState(emptyHealth())
  const [vaccine, setVaccine] = useState(emptyVaccine())

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "health.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="Health records are available to owners, managers and attendants." />
      </FarmShell>
    )
  }

  const due = dueVaccinations(state)
  const treatmentCost = state.healthRecords.reduce((sum, record) => sum + record.cost, 0)

  const saveHealth = () => {
    try {
      actions.addHealthRecord({
        date: health.date,
        batchId: health.batchId,
        kind: health.kind as "treatment" | "observation" | "checkup" | "vet_visit",
        title: health.title,
        description: health.description,
        medication: health.medication,
        dosage: health.dosage,
        cost: Number(health.cost) || 0,
        vet: health.vet,
      })
      toast({ title: "Health record saved", description: health.title })
      setHealthOpen(false)
      setHealth(emptyHealth())
    } catch (error) {
      toast({
        title: "Could not save record",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const saveVaccine = () => {
    try {
      actions.addVaccination(vaccine)
      toast({
        title: "Vaccination scheduled",
        description: `${vaccine.vaccine} on ${dateShort(vaccine.scheduledDate)}.`,
      })
      setVaccineOpen(false)
      setVaccine(emptyVaccine())
    } catch (error) {
      toast({
        title: "Could not schedule vaccination",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Health & Medication"
        subtitle="Log treatments, vet visits and vaccination schedules per batch."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setVaccine({ ...emptyVaccine(), batchId: state.batches[0]?.id ?? "" })
                setVaccineOpen(true)
              }}
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              <Syringe className="h-4 w-4" /> Schedule vaccine
            </button>
            <button
              type="button"
              onClick={() => {
                setHealth({ ...emptyHealth(), batchId: state.batches[0]?.id ?? "" })
                setHealthOpen(true)
              }}
              className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
            >
              <Plus className="h-4 w-4" /> Add record
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Health records" value={state.healthRecords.length} />
        <Stat
          label="Vaccinations due"
          value={due.length}
          tone={due.length > 0 ? "warn" : "good"}
          hint="Within the next 7 days or overdue"
        />
        <Stat label="Medication spend" value={naira(treatmentCost)} />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card title="Vaccination schedule">
          <ul className="divide-y divide-stone-100">
            {state.vaccinations.length === 0 && (
              <li className="py-4 text-sm text-stone-400">No vaccinations scheduled.</li>
            )}
            {state.vaccinations.map((entry) => {
              const batch = state.batches.find((item) => item.id === entry.batchId)
              const administered = Boolean(entry.administeredDate)
              return (
                <li key={entry.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-stone-800">{entry.vaccine}</p>
                    <p className="text-xs text-stone-500">
                      {batch?.name ?? "Batch"} · due {dateShort(entry.scheduledDate)}
                    </p>
                  </div>
                  {administered ? (
                    <Badge tone="green">
                      Done {dateShort(entry.administeredDate ?? "")}
                    </Badge>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        actions.completeVaccination(entry.id, todayISO())
                        toast({ title: "Vaccination marked complete" })
                      }}
                      className="rounded-md border border-forest-300 px-2.5 py-1 text-xs font-medium text-forest-700 hover:bg-forest-50"
                    >
                      Mark administered
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Due & overdue">
          <ul className="divide-y divide-stone-100">
            {due.length === 0 && (
              <li className="py-4 text-sm text-stone-400">
                Nothing due in the next 7 days.
              </li>
            )}
            {due.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-stone-800">{entry.vaccine}</p>
                  <p className="text-xs text-stone-500">
                    {state.batches.find((batch) => batch.id === entry.batchId)?.name}
                  </p>
                </div>
                <Badge tone={entry.scheduledDate < todayISO() ? "red" : "amber"}>
                  {entry.scheduledDate < todayISO() ? "Overdue" : "Upcoming"} ·{" "}
                  {dateShort(entry.scheduledDate)}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Health records">
        <DataTable
          rows={state.healthRecords}
          keyOf={(record) => record.id}
          empty="No health records yet."
          columns={[
            { header: "Date", cell: (record) => dateShort(record.date) },
            {
              header: "Batch",
              cell: (record) =>
                state.batches.find((batch) => batch.id === record.batchId)?.name ?? "—",
            },
            {
              header: "Type",
              cell: (record) => <Badge>{KIND_LABEL[record.kind]}</Badge>,
            },
            { header: "Title", cell: (record) => record.title },
            {
              header: "Medication",
              cell: (record) =>
                record.medication
                  ? `${record.medication}${record.dosage ? ` · ${record.dosage}` : ""}`
                  : "—",
            },
            { header: "Vet", cell: (record) => record.vet || "—" },
            {
              header: "Cost",
              align: "right",
              cell: (record) => naira(record.cost),
            },
          ]}
        />
      </Card>

      <Modal
        open={healthOpen}
        onClose={() => setHealthOpen(false)}
        title="Add health record"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setHealthOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveHealth}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Save record
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date">
              <TextInput
                type="date"
                value={health.date}
                onChange={(event) => setHealth({ ...health, date: event.target.value })}
              />
            </Field>
            <Field label="Batch">
              <SelectInput
                value={health.batchId}
                onChange={(event) =>
                  setHealth({ ...health, batchId: event.target.value })
                }
              >
                <option value="">Select batch</option>
                {state.batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Record type">
              <SelectInput
                value={health.kind}
                onChange={(event) => setHealth({ ...health, kind: event.target.value })}
              >
                {Object.entries(KIND_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Title">
              <TextInput
                value={health.title}
                onChange={(event) => setHealth({ ...health, title: event.target.value })}
                placeholder="e.g. Respiratory symptoms in House B"
              />
            </Field>
          </div>
          <Field label="Description">
            <TextArea
              value={health.description}
              onChange={(event) =>
                setHealth({ ...health, description: event.target.value })
              }
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Medication">
              <TextInput
                value={health.medication}
                onChange={(event) =>
                  setHealth({ ...health, medication: event.target.value })
                }
              />
            </Field>
            <Field label="Dosage">
              <TextInput
                value={health.dosage}
                onChange={(event) => setHealth({ ...health, dosage: event.target.value })}
                placeholder="e.g. 5 ml / 10 L water"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Cost (₦)">
              <TextInput
                type="number"
                min={0}
                value={health.cost}
                onChange={(event) => setHealth({ ...health, cost: event.target.value })}
              />
            </Field>
            <Field label="Vet / attendant">
              <TextInput
                value={health.vet}
                onChange={(event) => setHealth({ ...health, vet: event.target.value })}
              />
            </Field>
          </div>
        </div>
      </Modal>

      <Modal
        open={vaccineOpen}
        onClose={() => setVaccineOpen(false)}
        title="Schedule vaccination"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVaccineOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveVaccine}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Schedule
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Batch">
            <SelectInput
              value={vaccine.batchId}
              onChange={(event) =>
                setVaccine({ ...vaccine, batchId: event.target.value })
              }
            >
              <option value="">Select batch</option>
              {state.batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Vaccine">
            <TextInput
              value={vaccine.vaccine}
              onChange={(event) =>
                setVaccine({ ...vaccine, vaccine: event.target.value })
              }
              placeholder="e.g. Lasota"
            />
          </Field>
          <Field label="Scheduled date">
            <TextInput
              type="date"
              value={vaccine.scheduledDate}
              onChange={(event) =>
                setVaccine({ ...vaccine, scheduledDate: event.target.value })
              }
            />
          </Field>
          <Field label="Notes">
            <TextArea
              value={vaccine.notes}
              onChange={(event) => setVaccine({ ...vaccine, notes: event.target.value })}
            />
          </Field>
        </div>
      </Modal>
    </FarmShell>
  )
}
