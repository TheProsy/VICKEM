"use client"

import { useState } from "react"
import { PackagePlus, SlidersHorizontal } from "lucide-react"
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
import { can } from "@/lib/permissions"
import { inventoryStock, lowInventoryItems } from "@/lib/selectors"
import { dateTime } from "@/lib/format"

const CATEGORIES = [
  "feed",
  "medication",
  "equipment",
  "cleaning",
  "packaging",
  "other",
] as const

function emptyItem() {
  return {
    name: "",
    category: "medication",
    unit: "piece",
    openingQty: "",
    minQty: "",
    location: "",
  }
}

export default function InventoryPage() {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()
  const [itemOpen, setItemOpen] = useState(false)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [item, setItem] = useState(emptyItem())
  const [adjust, setAdjust] = useState({ itemId: "", delta: "", reason: "" })

  if (!session) return <FarmShell>{null}</FarmShell>

  if (!can(session.role, "inventory.manage")) {
    return (
      <FarmShell>
        <AccessDenied message="Inventory is available to owners, managers, attendants and storekeepers." />
      </FarmShell>
    )
  }

  const low = lowInventoryItems(state)
  const totalUnits = state.inventoryItems.reduce(
    (sum, entry) => sum + inventoryStock(state, entry.id),
    0
  )

  const saveItem = () => {
    try {
      actions.addInventoryItem({
        name: item.name,
        category: item.category as (typeof CATEGORIES)[number],
        unit: item.unit,
        openingQty: Number(item.openingQty) || 0,
        minQty: Number(item.minQty) || 0,
        location: item.location,
      })
      toast({ title: "Inventory item added", description: item.name })
      setItemOpen(false)
      setItem(emptyItem())
    } catch (error) {
      toast({
        title: "Could not add item",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  const saveAdjustment = () => {
    try {
      actions.adjustInventory(
        adjust.itemId,
        Number(adjust.delta),
        adjust.reason
      )
      toast({ title: "Stock adjusted", description: adjust.reason })
      setAdjustOpen(false)
      setAdjust({ itemId: "", delta: "", reason: "" })
    } catch (error) {
      toast({
        title: "Could not adjust stock",
        description: error instanceof Error ? error.message : "Check the values.",
        variant: "destructive",
      })
    }
  }

  return (
    <FarmShell>
      <PageHeader
        title="Inventory"
        subtitle="Track medications, equipment, cleaning supplies and packaging."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setAdjust({
                  itemId: state.inventoryItems[0]?.id ?? "",
                  delta: "",
                  reason: "",
                })
                setAdjustOpen(true)
              }}
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              <SlidersHorizontal className="h-4 w-4" /> Adjust stock
            </button>
            <button
              type="button"
              onClick={() => setItemOpen(true)}
              className="inline-flex items-center gap-1 rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white hover:bg-forest-600"
            >
              <PackagePlus className="h-4 w-4" /> Add item
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Inventory items" value={state.inventoryItems.length} />
        <Stat label="Low stock" value={low.length} tone={low.length ? "warn" : "good"} />
        <Stat label="Total units on hand" value={totalUnits.toLocaleString()} />
      </div>

      <Card title="Items">
        <DataTable
          rows={state.inventoryItems}
          keyOf={(entry) => entry.id}
          empty="No inventory items yet."
          columns={[
            {
              header: "Item",
              cell: (entry) => (
                <div>
                  <p className="font-medium text-stone-900">{entry.name}</p>
                  <p className="text-xs capitalize text-stone-500">{entry.category}</p>
                </div>
              ),
            },
            {
              header: "Location",
              cell: (entry) => entry.location || "—",
            },
            {
              header: "Stock",
              align: "right",
              cell: (entry) => {
                const stock = inventoryStock(state, entry.id)
                const isLow = stock <= entry.minQty
                return (
                  <span
                    className={
                      isLow ? "font-semibold text-danger-500" : "font-semibold text-stone-900"
                    }
                  >
                    {stock.toLocaleString()} {entry.unit}
                  </span>
                )
              },
            },
            {
              header: "Minimum",
              align: "right",
              cell: (entry) => `${entry.minQty} ${entry.unit}`,
            },
            {
              header: "Status",
              align: "right",
              cell: (entry) =>
                inventoryStock(state, entry.id) <= entry.minQty ? (
                  <Badge tone="red">Reorder</Badge>
                ) : (
                  <Badge tone="green">OK</Badge>
                ),
            },
          ]}
        />
      </Card>

      <div className="mt-6">
        <Card title="Recent stock movements">
          <DataTable
            rows={state.inventoryMovements.slice(0, 20)}
            keyOf={(movement) => movement.id}
            empty="No stock movements yet."
            columns={[
              {
                header: "When",
                cell: (movement) => (
                  <span className="text-xs text-stone-500">
                    {dateTime(movement.date)}
                  </span>
                ),
              },
              {
                header: "Item",
                cell: (movement) =>
                  state.inventoryItems.find((entry) => entry.id === movement.itemId)
                    ?.name ?? "—",
              },
              {
                header: "Change",
                align: "right",
                cell: (movement) => (
                  <span
                    className={
                      movement.delta >= 0 ? "text-success-600" : "text-danger-500"
                    }
                  >
                    {movement.delta > 0 ? "+" : ""}
                    {movement.delta}
                  </span>
                ),
              },
              { header: "Reason", cell: (movement) => movement.reason },
              { header: "By", cell: (movement) => movement.by },
            ]}
          />
        </Card>
      </div>

      <Modal
        open={itemOpen}
        onClose={() => setItemOpen(false)}
        title="Add inventory item"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setItemOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveItem}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Add item
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Item name">
            <TextInput
              value={item.name}
              onChange={(event) => setItem({ ...item, name: event.target.value })}
              placeholder="e.g. Disinfectant"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Category">
              <SelectInput
                value={item.category}
                onChange={(event) => setItem({ ...item, category: event.target.value })}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category} className="capitalize">
                    {category}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Unit">
              <TextInput
                value={item.unit}
                onChange={(event) => setItem({ ...item, unit: event.target.value })}
                placeholder="bottle, piece, pack…"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Opening quantity">
              <TextInput
                type="number"
                min={0}
                value={item.openingQty}
                onChange={(event) =>
                  setItem({ ...item, openingQty: event.target.value })
                }
              />
            </Field>
            <Field label="Minimum level">
              <TextInput
                type="number"
                min={0}
                value={item.minQty}
                onChange={(event) => setItem({ ...item, minQty: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Storage location">
            <TextInput
              value={item.location}
              onChange={(event) => setItem({ ...item, location: event.target.value })}
              placeholder="e.g. Store room shelf 2"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="Adjust inventory stock"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdjustOpen(false)}
              className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveAdjustment}
              className="rounded-md bg-forest-700 px-4 py-2 text-sm font-medium text-white"
            >
              Apply adjustment
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <Field label="Item">
            <SelectInput
              value={adjust.itemId}
              onChange={(event) =>
                setAdjust({ ...adjust, itemId: event.target.value })
              }
            >
              <option value="">Select item</option>
              {state.inventoryItems.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} · {inventoryStock(state, entry.id)} {entry.unit}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Quantity change" hint="Positive adds stock, negative removes it.">
            <TextInput
              type="number"
              value={adjust.delta}
              onChange={(event) => setAdjust({ ...adjust, delta: event.target.value })}
            />
          </Field>
          <Field label="Reason">
            <TextInput
              value={adjust.reason}
              onChange={(event) => setAdjust({ ...adjust, reason: event.target.value })}
              placeholder="e.g. Used for House A disinfection"
            />
          </Field>
        </div>
      </Modal>
    </FarmShell>
  )
}
