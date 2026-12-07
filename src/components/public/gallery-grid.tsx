"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

const GROUPS = ["All", "Farm", "Poultry", "Eggs", "Daily Activities"] as const

export function GalleryGrid() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("All")
  const [active, setActive] = useState<number | null>(null)

  const photos = useMemo(
    () =>
      group === "All"
        ? site.gallery
        : site.gallery.filter((photo) => photo.group === group),
    [group]
  )

  useEffect(() => {
    if (active === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null)
      if (event.key === "ArrowRight")
        setActive((current) => (current === null ? null : (current + 1) % photos.length))
      if (event.key === "ArrowLeft")
        setActive((current) =>
          current === null ? null : (current - 1 + photos.length) % photos.length
        )
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, photos.length])

  const current = active === null ? null : photos[active]

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {GROUPS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => {
              setGroup(option)
              setActive(null)
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium",
              group === option
                ? "border-forest-900 bg-forest-900 text-cream-50"
                : "border-forest-200 bg-white text-charcoal-700 hover:border-forest-400"
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setActive(index)}
            className="card-3d group overflow-hidden rounded-2xl border border-forest-100 bg-white text-left"
          >
            <span className="relative block aspect-[4/3] overflow-hidden">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </span>
            <span className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-charcoal-700">{photo.caption}</span>
              <span className="text-xs text-stone-400">{photo.group}</span>
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4"
          onMouseDown={() => setActive(null)}
        >
          <div
            className="relative flex max-h-full w-full max-w-5xl flex-col"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="90vw"
                className="object-contain"
                priority
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-4 text-cream-100">
              <p className="text-sm">{current.caption}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setActive((index) =>
                      index === null ? null : (index - 1 + photos.length) % photos.length
                    )
                  }
                  className="rounded-full border border-white/30 p-2 hover:bg-white/10"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setActive((index) => (index === null ? null : (index + 1) % photos.length))
                  }
                  className="rounded-full border border-white/30 p-2 hover:bg-white/10"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Close gallery"
                  onClick={() => setActive(null)}
                  className="rounded-full border border-white/30 p-2 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
