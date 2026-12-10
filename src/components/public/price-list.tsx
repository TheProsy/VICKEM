"use client"

import { initialState } from "@/lib/seed"
import { naira } from "@/lib/format"

export function PriceList() {
  const { settings, eggUnits } = initialState
  const units = eggUnits.filter((unit) => unit.active)

  if (!settings.showPrices || units.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-forest-200 bg-mint-50 px-4 py-3 text-sm text-forest-800">
        Current prices are confirmed on enquiry. Ask us for today&apos;s rate and
        availability.
      </div>
    )
  }

  return (
    <div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {units.map((unit) => (
          <li
            key={unit.id}
            className="flex items-center justify-between rounded-xl border border-forest-100 bg-white px-4 py-3"
          >
            <span>
              <span className="block text-sm font-medium text-charcoal-800">
                {unit.name}
              </span>
              <span className="text-xs text-stone-400">{unit.eggsPerUnit} eggs</span>
            </span>
            <span className="font-display text-lg font-bold text-forest-900">
              {naira(unit.price)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-stone-500">
        Indicative prices only — final price and availability are confirmed by farm
        staff and may change.
      </p>
    </div>
  )
}
