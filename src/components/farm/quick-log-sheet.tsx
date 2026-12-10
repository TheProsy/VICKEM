"use client"

import * as React from "react"
import { Egg, Skull, Wheat, X } from "lucide-react"
import { useFarm } from "@/lib/store"
import { can } from "@/lib/permissions"
import { todayISO } from "@/lib/format"
import { batchLive } from "@/lib/selectors"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

type QuickTab = "eggs" | "feed" | "mortality"

export function QuickLogSheet({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { state, session, actions } = useFarm()
  const { toast } = useToast()

  const canEggs = session ? can(session.role, "eggs.record") : false
  const canFeed = session ? can(session.role, "feed.manage") : false
  const canMortality = session ? can(session.role, "mortality.record") : false

  const [tab, setTab] = React.useState<QuickTab>(
    canEggs ? "eggs" : canFeed ? "feed" : "mortality"
  )

  const activeBatches = state.batches.filter(
    (b) => b.status === "growing" || b.status === "laying"
  )
  const layerBatches = activeBatches.filter((b) => b.type === "layer")

  const [eggBatchId, setEggBatchId] = React.useState("")
  const [totalEggs, setTotalEggs] = React.useState("")
  const [brokenEggs, setBrokenEggs] = React.useState("0")

  const [feedProductId, setFeedProductId] = React.useState("")
  const [feedBatchId, setFeedBatchId] = React.useState("")
  const [feedBags, setFeedBags] = React.useState("1")

  const [mortBatchId, setMortBatchId] = React.useState("")
  const [mortQty, setMortQty] = React.useState("1")
  const [mortReason, setMortReason] = React.useState("")

  React.useEffect(() => {
    if (!open) return
    if (!eggBatchId && layerBatches[0]) setEggBatchId(layerBatches[0].id)
    if (!feedProductId && state.feedProducts[0]) setFeedProductId(state.feedProducts[0].id)
    if (!feedBatchId && activeBatches[0]) setFeedBatchId(activeBatches[0].id)
    if (!mortBatchId && activeBatches[0]) setMortBatchId(activeBatches[0].id)
  }, [open, layerBatches, state.feedProducts, activeBatches, eggBatchId, feedProductId, feedBatchId, mortBatchId])

  if (!open || !session) return null
  if (!canEggs && !canFeed && !canMortality) return null

  const submitEggs = () => {
    try {
      const batch = layerBatches.find((b) => b.id === eggBatchId) ?? layerBatches[0]
      if (!batch) throw new Error("Add an active layer batch first.")
      actions.recordEggProduction({
        date: todayISO(),
        houseId: batch.houseId,
        batchId: batch.id,
        total: Number(totalEggs),
        broken: Number(brokenEggs) || 0,
        dirty: 0,
        rejected: 0,
        notes: "Logged via quick coop sheet",
      })
      toast({ title: "Eggs recorded", description: `${totalEggs} total eggs logged.` })
      setTotalEggs("")
      setBrokenEggs("0")
      onClose()
    } catch (err) {
      toast({
        title: "Could not log eggs",
        description: err instanceof Error ? err.message : "Check values.",
        variant: "destructive",
      })
    }
  }

  const submitFeed = () => {
    try {
      const prod = state.feedProducts.find((p) => p.id === feedProductId) ?? state.feedProducts[0]
      if (!prod) throw new Error("Add a feed product first.")
      const batch = activeBatches.find((b) => b.id === feedBatchId)
      const bags = Number(feedBags) || 0
      actions.issueFeed({
        date: todayISO(),
        productId: prod.id,
        houseId: batch?.houseId,
        batchId: batch?.id,
        qtyKg: bags * prod.bagSizeKg,
        reason: `${bags} bag(s) issued via quick coop sheet`,
      })
      toast({ title: "Feed issued", description: `${bags} bag(s) of ${prod.name} issued.` })
      setFeedBags("1")
      onClose()
    } catch (err) {
      toast({
        title: "Could not issue feed",
        description: err instanceof Error ? err.message : "Check values.",
        variant: "destructive",
      })
    }
  }

  const submitMortality = () => {
    try {
      const batch = activeBatches.find((b) => b.id === mortBatchId) ?? activeBatches[0]
      if (!batch) throw new Error("Add an active batch first.")
      actions.recordMortality({
        date: todayISO(),
        batchId: batch.id,
        qty: Number(mortQty),
        reason: mortReason.trim() || "Daily routine check",
        observations: "Logged via quick coop sheet",
      })
      toast({ title: "Mortality recorded", description: `${mortQty} birds logged.` })
      setMortQty("1")
      setMortReason("")
      onClose()
    } catch (err) {
      toast({
        title: "Could not log mortality",
        description: err instanceof Error ? err.message : "Check values.",
        variant: "destructive",
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex animate-fade-in items-end justify-center bg-black/50 sm:items-center sm:p-4 print:hidden"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-md animate-sheet-in rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-900">Quick Coop Log</h2>
            <p className="text-xs text-stone-500">Record daily numbers in two taps.</p>
          </div>
          <button
            type="button"
            aria-label="Close quick log"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1 text-xs font-semibold">
          {canEggs && (
            <button
              type="button"
              onClick={() => setTab("eggs")}
              className={cn(
                "flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg transition-colors",
                tab === "eggs" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
              )}
            >
              <Egg className="h-3.5 w-3.5" /> Eggs
            </button>
          )}
          {canFeed && (
            <button
              type="button"
              onClick={() => setTab("feed")}
              className={cn(
                "flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg transition-colors",
                tab === "feed" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
              )}
            >
              <Wheat className="h-3.5 w-3.5" /> Feed
            </button>
          )}
          {canMortality && (
            <button
              type="button"
              onClick={() => setTab("mortality")}
              className={cn(
                "flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg transition-colors",
                tab === "mortality" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
              )}
            >
              <Skull className="h-3.5 w-3.5" /> Mortality
            </button>
          )}
        </div>

        {tab === "eggs" && canEggs && (
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-medium text-stone-700">
              Layer batch
              <select
                value={eggBatchId}
                onChange={(e) => setEggBatchId(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {layerBatches.length === 0 && <option value="">No active layer batch</option>}
                {layerBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({batchLive(state, b.id)} live)
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium text-stone-700">
                Total eggs
                <input
                  type="number"
                  min={1}
                  value={totalEggs}
                  onChange={(e) => setTotalEggs(e.target.value)}
                  placeholder="e.g. 900"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm font-medium text-stone-700">
                Broken
                <input
                  type="number"
                  min={0}
                  value={brokenEggs}
                  onChange={(e) => setBrokenEggs(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={submitEggs}
              className="mt-2 min-h-[44px] w-full rounded-lg bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
            >
              Save egg collection
            </button>
          </div>
        )}

        {tab === "feed" && canFeed && (
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-medium text-stone-700">
              Feed product
              <select
                value={feedProductId}
                onChange={(e) => setFeedProductId(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {state.feedProducts.length === 0 && <option value="">No feed products yet</option>}
                {state.feedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.bagSizeKg}kg/bag)
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium text-stone-700">
                Batch
                <select
                  value={feedBatchId}
                  onChange={(e) => setFeedBatchId(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {activeBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-stone-700">
                Bags issued
                <input
                  type="number"
                  min={0.5}
                  step="0.5"
                  value={feedBags}
                  onChange={(e) => setFeedBags(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={submitFeed}
              className="mt-2 min-h-[44px] w-full rounded-lg bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-700"
            >
              Issue feed now
            </button>
          </div>
        )}

        {tab === "mortality" && canMortality && (
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-medium text-stone-700">
              Flock batch
              <select
                value={mortBatchId}
                onChange={(e) => setMortBatchId(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {activeBatches.length === 0 && <option value="">No active batch</option>}
                {activeBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({batchLive(state, b.id)} live)
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium text-stone-700">
                Dead count
                <input
                  type="number"
                  min={1}
                  value={mortQty}
                  onChange={(e) => setMortQty(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm font-medium text-stone-700">
                Reason
                <input
                  value={mortReason}
                  onChange={(e) => setMortReason(e.target.value)}
                  placeholder="e.g. Heat stress"
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={submitMortality}
              className="mt-2 min-h-[44px] w-full rounded-lg bg-danger-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
            >
              Save mortality record
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
