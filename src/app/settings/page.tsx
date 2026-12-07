"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, RotateCcw } from "lucide-react"
import { FarmShell } from "@/components/farm/farm-shell"
import {
  AccessDenied,
  Badge,
  Card,
  DataTable,
  Field,
  Modal,
  PageHeader,
  Stat,
  TextArea,
  TextInput,
} from "@/components/farm/ui"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { can } from "@/lib/permissions"
import type { Settings } from "@/lib/types"
import { naira } from "@/lib/format"

export default function SettingsPage() {
  const { state, session, cloudStatus, actions } = useFarm()
  const { toast } = useToast()
  const router = useRouter()
  const [form, setForm] = useState<Settings>(state.settings)
  const [houseOpen, setHouseOpen] = useState(false)
  const [house, setHouse] = useState({ name: "", capacity: "" })
  const [unitOpen, setUnitOpen] = useState(false)
  const [unit, setUnit] = useState({
    name: "",
    unit: "crate",
    eggsPerUnit: "30",
    price: "",
  })

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "settings.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="Farm settings are available to the owner only." />
      </FarmShell>
    )
  }

  const saveSettings = () => {
    actions.updateSettings(form)
    toast({
      title: "Settings saved",
      description: "Farm profile and public website details updated.",
    })
  }

  const saveHouse = () => {
    try {
      actions.addHouse(house.name, Number(house.capacity))
      toast({ title: "House added", description: house.name })
      setHouseOpen(false)
      setHouse({ name: "", capacity: "" })
    } catch (error) {
      toast({
        title: "Could not add house",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const saveUnit = () => {
    try {
      actions.addEggUnit({
        name: unit.name,
        unit: unit.unit,
        eggsPerUnit: Number(unit.eggsPerUnit),
        price: Number(unit.price),
      })
      toast({ title: "Price added", description: unit.name })
      setUnitOpen(false)
      setUnit({ name: "", unit: "crate", eggsPerUnit: "30", price: "" })
    } catch (error) {
      toast({
        title: "Could not add price",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Settings"
        subtitle="Farm profile, public website details, houses and price list."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Houses" value={state.houses.length} />
        <Stat label="Egg packs" value={state.eggUnits.length} />
        <Stat label="Public prices" value={form.showPrices ? "Visible" : "Hidden"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Farm profile">
          <div className="grid gap-3">
            <Field label="Farm name">
              <TextInput
                value={form.farmName}
                onChange={(event) => setForm({ ...form, farmName: event.target.value })}
              />
            </Field>
            <Field label="Tagline">
              <TextInput
                value={form.tagline}
                onChange={(event) => setForm({ ...form, tagline: event.target.value })}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Phone">
                <TextInput
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </Field>
              <Field label="WhatsApp">
                <TextInput
                  value={form.whatsapp}
                  onChange={(event) => setForm({ ...form, whatsapp: event.target.value })}
                />
              </Field>
            </div>
            <Field label="Email">
              <TextInput
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </Field>
            <Field label="Address">
              <TextInput
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="City">
                <TextInput
                  value={form.city}
                  onChange={(event) => setForm({ ...form, city: event.target.value })}
                />
              </Field>
              <Field label="State">
                <TextInput
                  value={form.state}
                  onChange={(event) => setForm({ ...form, state: event.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Low feed threshold (kg)">
                <TextInput
                  type="number"
                  min={0}
                  value={form.lowFeedKg}
                  onChange={(event) =>
                    setForm({ ...form, lowFeedKg: Number(event.target.value) })
                  }
                />
              </Field>
              <Field label="Mortality alert threshold (%)">
                <TextInput
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={form.mortalityAlertPct ?? 3}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      mortalityAlertPct: Number(event.target.value),
                    })
                  }
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="RC number (optional)">
                <TextInput
                  value={form.rcNumber ?? ""}
                  onChange={(event) => setForm({ ...form, rcNumber: event.target.value })}
                  placeholder="RC 1445968"
                />
              </Field>
              <div className="flex flex-col justify-end gap-2 pb-1 text-sm text-stone-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.showPrices}
                    onChange={(event) =>
                      setForm({ ...form, showPrices: event.target.checked })
                    }
                  />
                  Show prices on public website
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form.showRcNumber)}
                    onChange={(event) =>
                      setForm({ ...form, showRcNumber: event.target.checked })
                    }
                  />
                  Show RC number publicly (only after verified)
                </label>
              </div>
            </div>
            <Field label="Public message">
              <TextArea
                value={form.tagline}
                onChange={(event) => setForm({ ...form, tagline: event.target.value })}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Public eggs status">
                <TextInput
                  value={form.publicEggsStatus ?? ""}
                  onChange={(event) =>
                    setForm({ ...form, publicEggsStatus: event.target.value })
                  }
                  placeholder="e.g. Available daily by tray & crate"
                />
              </Field>
              <Field label="Public live birds status">
                <TextInput
                  value={form.publicBirdsStatus ?? ""}
                  onChange={(event) =>
                    setForm({ ...form, publicBirdsStatus: event.target.value })
                  }
                  placeholder="e.g. Layers & broilers by arrangement"
                />
              </Field>
            </div>
            <Field label="Availability notice (optional)">
              <TextInput
                value={form.publicAvailabilityNote ?? ""}
                onChange={(event) =>
                  setForm({ ...form, publicAvailabilityNote: event.target.value })
                }
                placeholder="e.g. Same-day Lokoja pickup before 4pm"
              />
            </Field>
            <button
              type="button"
              onClick={saveSettings}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
            >
              Save settings
            </button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card
            title="Poultry houses"
            action={
              <button
                type="button"
                onClick={() => setHouseOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add house
              </button>
            }
          >
            <DataTable
              rows={state.houses}
              keyOf={(entry) => entry.id}
              compact
              columns={[
                { header: "House", cell: (entry) => entry.name },
                { header: "Code", cell: (entry) => entry.code },
                {
                  header: "Capacity",
                  align: "right",
                  cell: (entry) => entry.capacity.toLocaleString(),
                },
                {
                  header: "Status",
                  align: "right",
                  cell: (entry) => (
                    <div className="flex items-center justify-end gap-2">
                      <Badge tone={entry.active ? "green" : "neutral"}>
                        {entry.active ? "Active" : "Inactive"}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            actions.toggleHouseActive(entry.id)
                            toast({
                              title: entry.active ? "House deactivated" : "House activated",
                              description: entry.name,
                            })
                          } catch (error) {
                            toast({
                              title: "Cannot change house status",
                              description:
                                error instanceof Error
                                  ? error.message
                                  : "Check active batches.",
                              variant: "destructive",
                            })
                          }
                        }}
                        className="rounded border border-stone-300 px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-50"
                      >
                        {entry.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          </Card>

          <Card
            title="Egg price list"
            action={
              <button
                type="button"
                onClick={() => setUnitOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add pack
              </button>
            }
          >
            <DataTable
              rows={state.eggUnits}
              keyOf={(entry) => entry.id}
              compact
              columns={[
                { header: "Pack", cell: (entry) => entry.name },
                {
                  header: "Eggs",
                  align: "right",
                  cell: (entry) => entry.eggsPerUnit,
                },
                {
                  header: "Price",
                  align: "right",
                  cell: (entry) => naira(entry.price),
                },
                {
                  header: "Active",
                  align: "right",
                  cell: (entry) => (
                    <Badge tone={entry.active ? "green" : "neutral"}>
                      {entry.active ? "Yes" : "No"}
                    </Badge>
                  ),
                },
              ]}
            />
          </Card>

          <Card title="Workspace & Cloud Sync">
            <p className="text-sm text-stone-600">
              {cloudStatus === "connected" && session.mode === "supabase"
                ? "Connected to Supabase PostgreSQL. Changes sync automatically when online."
                : cloudStatus === "schema_pending"
                  ? "Supabase credentials are configured in .env.local, but tables are not installed yet. Paste supabase/setup.sql into the Supabase SQL Editor and run it."
                  : "Running in local browser mode. Sign in with a Supabase staff account to sync across devices."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Clear all local workspace records and restore a clean empty farm?"
                    )
                  ) {
                    actions.resetDemo()
                    toast({ title: "Workspace cleared", description: "Clean empty farm restored." })
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md border border-danger-500 px-3 py-2 text-sm font-medium text-danger-500 hover:bg-red-50"
              >
                <RotateCcw className="h-4 w-4" /> Clear local workspace
              </button>
              <button
                type="button"
                onClick={() => {
                  actions.logout()
                  router.replace("/login")
                }}
                className="rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-700 hover:bg-stone-50"
              >
                Sign out
              </button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={houseOpen}
        onClose={() => setHouseOpen(false)}
        title="Add poultry house"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setHouseOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveHouse}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Add house
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="House name">
            <TextInput
              value={house.name}
              onChange={(event) => setHouse({ ...house, name: event.target.value })}
              placeholder="e.g. House E"
            />
          </Field>
          <Field label="Capacity (birds)">
            <TextInput
              type="number"
              min={1}
              value={house.capacity}
              onChange={(event) =>
                setHouse({ ...house, capacity: event.target.value })
              }
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={unitOpen}
        onClose={() => setUnitOpen(false)}
        title="Add egg pack & price"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setUnitOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveUnit}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Add pack
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Pack name">
            <TextInput
              value={unit.name}
              onChange={(event) => setUnit({ ...unit, name: event.target.value })}
              placeholder="e.g. Crate of 30"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Unit label">
              <TextInput
                value={unit.unit}
                onChange={(event) => setUnit({ ...unit, unit: event.target.value })}
                placeholder="crate, dozen, piece…"
              />
            </Field>
            <Field label="Eggs per unit">
              <TextInput
                type="number"
                min={1}
                value={unit.eggsPerUnit}
                onChange={(event) =>
                  setUnit({ ...unit, eggsPerUnit: event.target.value })
                }
              />
            </Field>
          </div>
          <Field label="Price (₦)">
            <TextInput
              type="number"
              min={0}
              value={unit.price}
              onChange={(event) => setUnit({ ...unit, price: event.target.value })}
            />
          </Field>
        </div>
      </Modal>
    </FarmShell>
  )
}
