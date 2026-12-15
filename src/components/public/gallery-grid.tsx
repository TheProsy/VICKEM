"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, Loader2, Play, Trash2, X } from "lucide-react"
import { site } from "@/lib/site"
import type { GalleryGroup, GalleryMedia } from "@/lib/gallery"
import { useGalleryOwner } from "@/lib/use-gallery-owner"
import { cn } from "@/lib/utils"
import { Photo } from "./photo"
import { GalleryUploader } from "./gallery-uploader"

const GROUPS = ["All", "Farm", "Poultry", "Eggs", "Daily Activities"] as const

type Item = {
  key: string
  kind: "image" | "video"
  src: string
  full: string
  caption: string
  alt: string
  group: GalleryGroup
  managedId?: string
  staticPhoto?: boolean
}

function toItem(media: GalleryMedia): Item {
  return {
    key: media.id,
    kind: media.kind,
    src: media.thumbUrl,
    full: media.url,
    caption: media.caption,
    alt: media.caption || `Farm ${media.kind} from the ${media.group} gallery`,
    group: media.group,
    managedId: media.id,
  }
}

export function GalleryGrid({ managed }: { managed: GalleryMedia[] }) {
  const router = useRouter()
  const { isOwner, ownerName, getToken } = useGalleryOwner()
  const [group, setGroup] = useState<(typeof GROUPS)[number]>("All")
  const [active, setActive] = useState<number | null>(null)
  const [added, setAdded] = useState<GalleryMedia[]>([])
  const [serverMedia, setServerMedia] = useState<GalleryMedia[]>(managed)
  const [removed, setRemoved] = useState<Set<string>>(new Set())
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState("")
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setServerMedia(managed)
  }, [managed])

  useEffect(() => {
    if (active === null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [active])

  const combined = useMemo(() => {
    const byId = new Map<string, GalleryMedia>()
    for (const media of [...added, ...serverMedia]) {
      if (!byId.has(media.id)) byId.set(media.id, media)
    }
    return Array.from(byId.values()).filter((media) => !removed.has(media.id))
  }, [added, serverMedia, removed])

  const items = useMemo<Item[]>(() => {
    const hosted = combined.map(toItem)
    const seeded: Item[] = site.gallery.map((photo) => ({
      key: `static:${photo.src}`,
      kind: "image",
      src: photo.src,
      full: photo.src,
      caption: photo.caption,
      alt: photo.alt,
      group: photo.group as GalleryGroup,
      staticPhoto: true,
    }))
    return [...hosted, ...seeded]
  }, [combined])

  const visible = useMemo(
    () => (group === "All" ? items : items.filter((item) => item.group === group)),
    [group, items]
  )

  useEffect(() => {
    if (active === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null)
      if (event.key === "ArrowRight")
        setActive((current) =>
          current === null ? null : (current + 1) % visible.length
        )
      if (event.key === "ArrowLeft")
        setActive((current) =>
          current === null ? null : (current - 1 + visible.length) % visible.length
        )
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, visible.length])

  const handleUploaded = (uploaded: GalleryMedia[]) => {
    setAdded((current) => [...uploaded, ...current])
    router.refresh()
  }

  const handleDelete = async (item: Item) => {
    if (!isOwner || !item.managedId) return
    const confirmed = window.confirm(
      "Remove this photo or video from the gallery? It will also be deleted from storage."
    )
    if (!confirmed) return
    setDeletingId(item.managedId)
    setError("")
    try {
      const token = await getToken()
      if (!token) throw new Error("Your sign-in has expired. Sign in again and retry.")
      const res = await fetch("/api/gallery/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          publicId: item.managedId,
          resourceType: item.kind,
        }),
      })
      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as { error?: string }
        throw new Error(payload.error || "Could not remove that item. Please try again.")
      }
      setRemoved((current) => new Set(current).add(item.managedId as string))
      setActive(null)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove that item.")
    } finally {
      setDeletingId(null)
    }
  }

  const current = active === null ? null : visible[active]

  return (
    <div>
      {isOwner && (
        <GalleryUploader
          getToken={getToken}
          ownerName={ownerName}
          onUploaded={handleUploaded}
        />
      )}

      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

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
              "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2",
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
        {visible.map((item, index) => (
          <div
            key={item.key}
            className="card-3d group relative overflow-hidden rounded-2xl border border-forest-100 bg-white text-left"
          >
            <button
              type="button"
              onClick={() => setActive(index)}
              className="block w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-500"
            >
              <span className="relative block aspect-[4/3] overflow-hidden">
                {item.staticPhoto ? (
                  <Photo
                    src={item.src}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                {item.kind === "video" && (
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white shadow-lg backdrop-blur-sm">
                      <Play className="h-5 w-5 fill-current" />
                    </span>
                  </span>
                )}
              </span>
              <span className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-sm text-charcoal-700">
                  {item.caption || "Farm update"}
                </span>
                <span className="shrink-0 text-xs text-stone-500">{item.group}</span>
              </span>
            </button>
            {isOwner && item.managedId && (
              <button
                type="button"
                onClick={() => void handleDelete(item)}
                disabled={deletingId === item.managedId}
                aria-label="Remove from gallery"
                className="absolute right-2 top-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {deletingId === item.managedId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        ))}
      </div>

      {current &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/90 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActive(null)
            }}
          >
            <div className="relative flex max-h-full w-full max-w-5xl flex-col">
              <div className="relative mx-auto aspect-[4/3] max-h-[70dvh] w-full">
                {current.kind === "video" ? (
                  <video
                    key={current.key}
                    src={current.full}
                    poster={current.src}
                    controls
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full rounded-lg object-contain"
                  />
                ) : current.staticPhoto ? (
                  <Photo
                    src={current.src}
                    alt={current.alt}
                    sizes="90vw"
                    contain
                    priority
                  />
                ) : (
                  <img
                    src={current.full}
                    alt={current.alt}
                    className="h-full w-full rounded-lg object-contain"
                  />
                )}
              </div>
              <div className="mt-3 flex items-center justify-between gap-4 text-cream-100">
                <p className="line-clamp-2 min-w-0 flex-1 text-sm">{current.caption || "Farm update"}</p>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    aria-label="Previous item"
                    onClick={() =>
                      setActive((index) =>
                        index === null ? null : (index - 1 + visible.length) % visible.length
                      )
                    }
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/30 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next item"
                    onClick={() =>
                      setActive((index) =>
                        index === null ? null : (index + 1) % visible.length
                      )
                    }
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/30 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Close gallery"
                    onClick={() => setActive(null)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/30 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
