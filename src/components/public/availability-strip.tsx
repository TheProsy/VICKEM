"use client"

import Link from "next/link"
import { useFarm } from "@/lib/store"
import { EggBasketIcon, RoosterIcon } from "@/components/public/chicken-icons"

/**
 * Staff-configured availability summary shown on public buyer pages without fabricating live stock numbers.
 */
export function AvailabilityStrip() {
  const { state } = useFarm()
  const eggsStatus =
    state.settings.publicEggsStatus?.trim() || "Enquire for daily tray & crate availability"
  const birdsStatus =
    state.settings.publicBirdsStatus?.trim() || "Layers, broilers & noilers by arrangement"
  const note = state.settings.publicAvailabilityNote?.trim()

  return (
    <section className="border-y border-forest-100 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-xs sm:text-sm lg:px-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="inline-flex items-center gap-2 text-forest-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mint-100 text-forest-800">
              <EggBasketIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <strong className="font-semibold">Table Eggs:</strong>{" "}
              <span className="text-charcoal-700">{eggsStatus}</span>
            </span>
          </div>
          <div className="inline-flex items-center gap-2 text-forest-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-harvest-100 text-harvest-800">
              <RoosterIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <strong className="font-semibold">Live Birds:</strong>{" "}
              <span className="text-charcoal-700">{birdsStatus}</span>
            </span>
          </div>
          {note && <span className="text-xs font-medium text-harvest-800">{note}</span>}
        </div>
        <Link
          href="/contact"
          className="font-semibold text-forest-800 hover:text-forest-950 hover:underline"
        >
          Confirm current batch →
        </Link>
      </div>
    </section>
  )
}
