"use client"

import { useState } from "react"
import Link from "next/link"
import { Calculator } from "lucide-react"
import { initialState } from "@/lib/seed"
import { naira } from "@/lib/format"
import { EggBasketIcon } from "@/components/public/chicken-icons"

export function CrateCalculator() {
  const [crates, setCrates] = useState(5)
  const { settings, eggUnits } = initialState

  const crateUnit =
    eggUnits.find((u) => u.active && (u.unit === "crate" || u.unit === "tray")) ??
    eggUnits[0]
  const eggsPerCrate = crateUnit?.eggsPerUnit ?? 30
  const totalEggs = Math.max(0, crates) * eggsPerCrate
  const showEstimate =
    settings.showPrices && crateUnit && crateUnit.price > 0

  return (
    <div className="card-3d rounded-2xl border border-forest-100 bg-mint-50/70 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-cream-50">
            <EggBasketIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-forest-900">
              Crate &amp; Tray Estimator
            </h3>
            <p className="text-xs text-stone-600">
              Plan your order size ({eggsPerCrate} eggs per {crateUnit?.unit ?? "crate"}).
            </p>
          </div>
        </div>
        <Calculator className="h-4 w-4 text-forest-600" aria-hidden="true" />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800">
            Number of crates / trays: <span className="text-sm font-bold">{crates}</span>
          </label>
          <div className="mt-2 flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={100}
              value={crates}
              onChange={(e) => setCrates(Number(e.target.value))}
              aria-label="Number of crates"
              className="h-2 flex-1 cursor-pointer accent-forest-800"
            />
            <input
              type="number"
              min={1}
              max={1000}
              value={crates}
              onChange={(e) => setCrates(Math.max(1, Number(e.target.value) || 1))}
              aria-label="Exact crate count"
              className="w-20 rounded-lg border border-forest-200 bg-white px-2.5 py-1.5 text-center text-sm font-semibold text-forest-900"
            />
          </div>
        </div>

        <div className="rounded-xl border border-forest-200 bg-white px-4 py-3 text-right">
          <p className="text-xs text-stone-500">Total table eggs</p>
          <p className="font-display text-xl font-extrabold tabular-nums text-forest-900">
            {totalEggs.toLocaleString()} eggs
          </p>
          {showEstimate ? (
            <p className="text-xs font-medium text-harvest-700">
              Indicative: {naira(crates * crateUnit.price)}
            </p>
          ) : (
            <p className="text-[11px] text-stone-400">Price confirmed by staff</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-forest-100 pt-3">
        <p className="text-xs text-stone-600">
          Need wholesale quantities? Send an enquiry for bulk dispatch options.
        </p>
        <Link
          href="#enquire"
          className="rounded-lg bg-forest-900 px-4 py-2 text-xs font-semibold text-cream-50 hover:bg-forest-800"
        >
          Enquire below →
        </Link>
      </div>
    </div>
  )
}
