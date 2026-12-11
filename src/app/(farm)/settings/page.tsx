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
import type { EggUnit, FeedProduct, House, Settings } from "@/lib/types"
import type { InventoryItemInput } from "@/lib/store"
import { naira } from "@/lib/format"

export default function SettingsPage() {
  const { state, session, cloudStatus, actions } = useFarm()
  const { toast } = useToast()
  const router = useRouter()
  const [form, setForm] = useState<Settings>(state.settings)
  const [houseOpen, setHouseOpen] = useState(false)
  const [editingHouseId, setEditingHouseId] = useState<string | null>(null)
  const [house, setHouse] = useState({
    name: "",
    capacity: "",
    useType: "",
    locationDescription: "",
    notes: "",
  })
  const [unitOpen, setUnitOpen] = useState(false)
  const [unit, setUnit] = useState({
    name: "",
    unit: "crate",
    eggsPerUnit: "30",
    price: "",
  })
  const [eggUnitEdits, setEggUnitEdit] = useState<
    Record<string, Partial<Omit<EggUnit, "id">>>
  >({})
  const [feedProductEdits, setFeedProductEdit] = useState<
    Record<string, Partial<FeedProduct>>
  >({})
  const [inventoryItemEdits, setInventoryItemEdit] = useState<
    Record<string, Partial<InventoryItemInput>>
  >({})
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordBusy, setPasswordBusy] = useState(false)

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

  const changePassword = async () => {
    if (newPassword.length < 8) {
      toast({
        title: "Password too short",
        description: "Use at least 8 characters.",
        variant: "destructive",
      })
      return
    }
    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Re-enter the same new password in both fields.",
        variant: "destructive",
      })
      return
    }
    setPasswordBusy(true)
    try {
      await actions.changePassword(newPassword)
      toast({
        title: "Password updated",
        description: "Use your new password the next time you sign in.",
      })
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      toast({
        title: "Could not update password",
        description: error instanceof Error ? error.message : "Check your connection.",
        variant: "destructive",
      })
    } finally {
      setPasswordBusy(false)
    }
  }

  const emptyHouseForm = () => ({
    name: "",
    capacity: "",
    useType: "",
    locationDescription: "",
    notes: "",
  })

  const openAddHouse = () => {
    setEditingHouseId(null)
    setHouse(emptyHouseForm())
    setHouseOpen(true)
  }

  const openEditHouse = (entry: House) => {
    setEditingHouseId(entry.id)
    setHouse({
      name: entry.name,
      capacity: String(entry.capacity),
      useType: entry.useType ?? "",
      locationDescription: entry.locationDescription ?? "",
      notes: entry.notes ?? "",
    })
    setHouseOpen(true)
  }

  const saveHouse = () => {
    try {
      if (editingHouseId) {
        actions.updateHouse(editingHouseId, {
          name: house.name,
          capacity: Number(house.capacity),
          useType: house.useType,
          locationDescription: house.locationDescription,
          notes: house.notes,
        })
        toast({ title: "House updated", description: house.name })
      } else {
        actions.addHouse(
          house.name,
          Number(house.capacity),
          house.useType,
          house.locationDescription,
          house.notes
        )
        toast({ title: "House added", description: house.name })
      }
      setHouseOpen(false)
      setEditingHouseId(null)
      setHouse(emptyHouseForm())
    } catch (error) {
      toast({
        title: editingHouseId ? "Could not update house" : "Could not add house",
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
                placeholder="e.g. Same-day Ajaokuta pickup before 4pm"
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
                onClick={openAddHouse}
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
                {
                  header: "House",
                  cell: (entry) => (
                    <div>
                      <p className="font-medium text-stone-900">{entry.name}</p>
                      <p className="text-[11px] text-stone-400">{entry.code}</p>
                    </div>
                  ),
                },
                {
                  header: "Capacity",
                  align: "right",
                  cell: (entry) => entry.capacity.toLocaleString(),
                },
                {
                  header: "Use",
                  cell: (entry) => entry.useType || "—",
                },
                {
                  header: "Location",
                  cell: (entry) => entry.locationDescription || "—",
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
                        onClick={() => openEditHouse(entry)}
                        className="rounded border border-stone-300 px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-50"
                      >
                        Edit
                      </button>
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

          <Card title="Workspace &amp; Online Sync">
            <p className="text-sm text-stone-600">
              {cloudStatus === "connected" && session.mode === "supabase"
                ? "Your farm is connected online. Changes save automatically."
                : cloudStatus === "schema_pending"
                  ? "The online service is still being set up. Your records are safe on this device."
                  : "Offline mode — records are saved on this device. Sign in with a staff account to sync."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Reset all farm records and start with a clean, empty farm? This deletes every flock, batch, sale, expense, feed, inventory and staff record everywhere, and cannot be undone."
                    )
                  ) {
                    try {
                      actions.resetDemo()
                      toast({
                        title: "Workspace reset",
                        description:
                          session.mode === "supabase"
                            ? "A clean, empty farm was restored on this device and online."
                            : "A clean, empty farm was restored on this device.",
                      })
                    } catch (error) {
                      toast({
                        title: "Could not reset workspace",
                        description:
                          error instanceof Error ? error.message : "Only the owner can do this.",
                        variant: "destructive",
                      })
                    }
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md border border-danger-500 px-3 py-2 text-sm font-medium text-danger-500 hover:bg-red-50"
              >
                <RotateCcw className="h-4 w-4" /> Reset all farm records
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
            {session.mode === "supabase" && (
              <div className="mt-4 border-t border-stone-200 pt-4">
                <p className="text-sm font-medium text-stone-800">Change your password</p>
                <p className="mt-1 text-xs text-stone-500">
                  Use a unique password you do not use on any other website.
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <TextInput
                    type="password"
                    autoComplete="new-password"
                    placeholder="New password (min 8 characters)"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                  <TextInput
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                </div>
                <button
                  type="button"
                  disabled={passwordBusy}
                  onClick={changePassword}
                  className="mt-2 rounded-md bg-forest-700 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {passwordBusy ? "Updating…" : "Update password"}
                </button>
              </div>
            )}
          </Card>
        </div>

        <Card title="Prices &amp; Rates">
          <p className="text-sm text-stone-600 mb-4">
            Update prices and stock thresholds that change over time. These apply to
            public listings, stock alerts, and financial summaries.
          </p>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-forest-900 mb-3">
                Egg unit prices
              </h3>
              <div className="grid gap-2 sm:grid-cols-4">
                {state.eggUnits.map((unit) => (
                  <div
                    key={unit.id}
                    className="flex flex-col gap-2 p-3 rounded-lg border border-stone-200 bg-stone-50"
                  >
                    <span className="text-sm font-medium text-charcoal-700">
                      {unit.name}
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        value={unit.price.toString()}
                        onChange={(event) => {
                          const value = Number(event.target.value)
                          if (!Number.isNaN(value)) {
                            setEggUnitEdit(prev => ({ ...prev, [unit.id]: { price: value } }))
                          }
                        }}
                        className="w-24 rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                        placeholder="0"
                      />
                      <input
                        type="number"
                        min={1}
                        value={unit.eggsPerUnit.toString()}
                        onChange={(event) => {
                          const value = Number(event.target.value)
                          if (!Number.isNaN(value) && value > 0) {
                            setEggUnitEdit(prev => ({ ...prev, [unit.id]: { eggsPerUnit: value } }))
                          }
                        }}
                        className="w-24 rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                        placeholder="30"
                      />
                      <label className="flex items-center gap-1 text-xs text-stone-500">
                        <input
                          type="checkbox"
                          checked={unit.active}
                          onChange={() =>
                            setEggUnitEdit(prev => ({ ...prev, [unit.id]: { active: !unit.active } }))
                          }
                        />
                        {unit.active ? "Active" : "Inactive"}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          actions.updateEggUnit(
                            unit.id,
                            eggUnitEdits[unit.id] ?? {}
                          )
                          setEggUnitEdit(prev => { const next = { ...prev }; delete next[unit.id]; return next })
                          toast({
                            title: "Price updated",
                            description: `${unit.name} price saved.`,
                          })
                        }}
                        className="rounded-lg bg-forest-700 px-2 py-1.5 text-xs text-white hover:bg-forest-600 disabled:opacity-50"
                        disabled={
                          !eggUnitEdits[unit.id] ||
                          Object.keys(eggUnitEdits[unit.id]).length === 0
                        }
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-forest-900 mb-3">
                Feed product bag size &amp; stock
              </h3>
              <div className="grid gap-2 sm:grid-cols-4">
                {state.feedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex flex-col gap-2 p-3 rounded-lg border border-stone-200 bg-stone-50"
                  >
                    <span className="text-sm font-medium text-charcoal-700">
                      {product.name}
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        value={product.bagSizeKg.toString()}
                        onChange={(event) => {
                          const value = Number(event.target.value)
                          if (!Number.isNaN(value) && value > 0) {
                            setFeedProductEdit(prev => ({ ...prev, [product.id]: { bagSizeKg: value } }))
                          }
                        }}
                        className="w-24 rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                        placeholder="25"
                      />
                      <input
                        type="number"
                        min={0}
                        value={product.minKg.toString()}
                        onChange={(event) => {
                          const value = Number(event.target.value)
                          if (!Number.isNaN(value) && value >= 0) {
                            setFeedProductEdit(prev => ({ ...prev, [product.id]: { minKg: value } }))
                          }
                        }}
                        className="w-24 rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                        placeholder="150"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          actions.updateFeedProduct(
                            product.id,
                            feedProductEdits[product.id] ?? {}
                          )
                          setFeedProductEdit(prev => { const next = { ...prev }; delete next[product.id]; return next })
                          toast({
                            title: "Feed product updated",
                            description: `${product.name} bag size/min stock saved.`,
                          })
                        }}
                        className="rounded-lg bg-forest-700 px-2 py-1.5 text-xs text-white hover:bg-forest-600 disabled:opacity-50"
                        disabled={
                          !feedProductEdits[product.id] ||
                          Object.keys(feedProductEdits[product.id]).length === 0
                        }
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ))}
                {state.feedProducts.length === 0 && (
                  <p className="text-sm text-stone-500">
                    No feed products configured yet. Add one in Feed Management.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-forest-900 mb-3">
                Inventory item stock thresholds
              </h3>
              <div className="grid gap-2 sm:grid-cols-4">
                {state.inventoryItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 p-3 rounded-lg border border-stone-200 bg-stone-50"
                  >
                    <span className="text-sm font-medium text-charcoal-700">
                      {item.name}
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        value={item.openingQty.toString()}
                        onChange={(event) => {
                          const value = Number(event.target.value)
                          if (!Number.isNaN(value) && value >= 0) {
                            setInventoryItemEdit(prev => ({ ...prev, [item.id]: { openingQty: value } }))
                          }
                        }}
                        className="w-24 rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                        placeholder="0"
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.minQty.toString()}
                        onChange={(event) => {
                          const value = Number(event.target.value)
                          if (!Number.isNaN(value) && value >= 0) {
                            setInventoryItemEdit(prev => ({ ...prev, [item.id]: { minQty: value } }))
                          }
                        }}
                        className="w-24 rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                        placeholder="0"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          actions.updateInventoryItem(
                            item.id,
                            inventoryItemEdits[item.id] ?? {}
                          )
                          setInventoryItemEdit(prev => { const next = { ...prev }; delete next[item.id]; return next })
                          toast({
                            title: "Inventory item updated",
                            description: `${item.name} opening qty/min stock saved.`,
                          })
                        }}
                        className="rounded-lg bg-forest-700 px-2 py-1.5 text-xs text-white hover:bg-forest-600 disabled:opacity-50"
                        disabled={
                          !inventoryItemEdits[item.id] ||
                          Object.keys(inventoryItemEdits[item.id]).length === 0
                        }
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ))}
                {state.inventoryItems.length === 0 && (
                  <p className="text-sm text-stone-500">
                    No inventory items configured yet. Add one in Inventory
                    Management.
                  </p>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
      <Modal
        open={houseOpen}
        onClose={() => setHouseOpen(false)}
        title={editingHouseId ? "Edit poultry house" : "Add poultry house"}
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
              {editingHouseId ? "Save changes" : "Add house"}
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
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Capacity (birds)">
              <TextInput
                type="number"
                min={0}
                value={house.capacity}
                onChange={(event) =>
                  setHouse({ ...house, capacity: event.target.value })
                }
              />
            </Field>
            <Field label="Use (e.g. layers, broilers)">
              <TextInput
                value={house.useType}
                onChange={(event) => setHouse({ ...house, useType: event.target.value })}
                placeholder="Layers"
              />
            </Field>
          </div>
          <Field label="Location / description">
            <TextInput
              value={house.locationDescription}
              onChange={(event) =>
                setHouse({ ...house, locationDescription: event.target.value })
              }
              placeholder="e.g. Behind the feed store"
            />
          </Field>
          <Field label="Notes">
            <TextArea
              value={house.notes}
              onChange={(event) => setHouse({ ...house, notes: event.target.value })}
              placeholder="Optional notes about this house"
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
