"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, Loader2, Play, Trash2, X } from "lucide-react"
import { GALLERY_GROUPS, type GalleryGroup, type GalleryMedia } from "@/lib/gallery"
import { farmGallery, formatClipDuration, type FarmPhoto, type FarmVideo } from "@/lib/farm-media"
import { useGalleryOwner } from "@/lib/use-gallery-owner"
import { cn } from "@/lib/utils"
import { Photo } from "./photo"
import { GalleryUploader } from "./gallery-uploader"

const GROUPS = ["All", ...GALLERY_GROUPS] as const

type Item = {
  key: string
  kind: "image" | "video"
  group: GalleryGroup
  caption: string
  alt: string
  orientation: "landscape" | "portrait"
  imageSrc?: string
  thumbUrl?: string
  poster?: string
  posterFull?: string
  fullUrl?: string
  duration?: number
  managedId?: string
}

function toManagedItem(media: GalleryMedia): Item {
  return {
    key: `managed:${media.id}`,
    kind: media.kind,
    group: media.group,
    caption: media.caption,
    alt: media.caption || `Farm ${media.kind} from the ${media.group} gallery`,
    orientation: "landscape",
    thumbUrl: media.thumbUrl,
    fullUrl: media.url,
    poster: media.kind === "video" ? media.thumbUrl : undefined,
    managedId: media.id,
  }
}

function toStaticItem(item: FarmPhoto | FarmVideo): Item {
  if (item.kind === "image") {
    return {
      key: `photo:${item.slug}`,
      kind: "image",
      group: item.group,
      caption: item.caption,
      alt: item.alt,
      orientation: item.orientation,
      imageSrc: item.src,
    }
  }
  return {
    key: `video:${item.slug}`,
    kind: "video",
    group: item.group,
    caption: item.caption,
    alt: item.alt,
    orientation: item.orientation,
    fullUrl: item.src,
    poster: item.posterSmall,
    posterFull: item.poster,
    duration: item.duration,
  }
}

const STATIC_ITEMS: Item[] = farmGallery.map(toStaticItem)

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
  const touchStartX = useRef<number | null>(null)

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

  const items = useMemo<Item[]>(
    () => [...combined.map(toManagedItem), ...STATIC_ITEMS],
    [combined]
  )

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of items) map.set(item.group, (map.get(item.group) ?? 0) + 1)
    return map
  }, [items])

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

  const step = (delta: number) =>
    setActive((current) =>
      current === null
        ? null
        : (current + delta + visible.length) % visible.length
    )

  const current = active === null ? null : visible[active]
  const portrait = current?.orientation === "portrait"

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

      <div className="-mx-5 mb-2 flex gap-2 overflow-x-auto px-5 pb-3 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
        {GROUPS.map((option) => {
          const count = option === "All" ? items.length : (counts.get(option) ?? 0)
          const isActive = group === option
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setGroup(option)
                setActive(null)
              }}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2",
                isActive
                  ? "border-forest-900 bg-forest-900 text-cream-50 shadow-sm"
                  : "border-forest-200 bg-white text-charcoal-700 hover:border-forest-400"
              )}
            >
              {option}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                  isActive ? "bg-cream-50/20" : "bg-mint-100 text-forest-800"
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mb-5 text-sm text-stone-500" aria-live="polite">
        Showing {visible.length} of {items.length} farm moments
        {group !== "All" ? ` in ${group}` : ""}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-forest-200 bg-mint-50 px-4 py-8 text-center text-sm text-forest-800">
          Nothing here yet. Try another section above.
        </p>
      ) : (
        <div className="columns-2 gap-3 sm:gap-4 lg:columns-3 xl:columns-4">
          {visible.map((item, index) => (
            <div
              key={item.key}
              className="group relative mb-3 break-inside-avoid sm:mb-4"
            >
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`${item.kind === "video" ? "Watch video" : "View photo"}: ${item.caption || item.alt}`}
                className="block w-full overflow-hidden rounded-2xl bg-forest-950 text-left shadow-sm ring-1 ring-forest-900/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2"
              >
                <span
                  className={cn(
                    "relative block overflow-hidden",
                    item.orientation === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]"
                  )}
                >
                  {item.imageSrc ? (
                    <Photo
                      src={item.imageSrc}
                      alt=""
                      sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 31vw, 46vw"
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.poster ?? item.thumbUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <span
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/75 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  {item.kind === "video" && (
                    <>
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-950/60 text-cream-50 shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 sm:h-14 sm:w-14">
                          <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                        </span>
                      </span>
                      {item.duration ? (
                        <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-forest-950/65 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-cream-50 backdrop-blur-sm">
                          {formatClipDuration(item.duration)}
                        </span>
                      ) : null}
                    </>
                  )}
                  <span className="absolute inset-x-0 bottom-0 p-3">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-harvest-300">
                      {item.group}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[13px] font-medium leading-snug text-cream-50">
                      {item.caption || "Farm update"}
                    </span>
                  </span>
                </span>
              </button>
              {isOwner && item.managedId && (
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  disabled={deletingId === item.managedId}
                  aria-label="Remove from gallery"
                  className="absolute right-2 top-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {deletingId === item.managedId ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {current &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            className="fixed inset-0 z-[100] flex flex-col bg-forest-950/95 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActive(null)
            }}
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(event) => {
              const start = touchStartX.current
              touchStartX.current = null
              if (start === null) return
              if ((event.target as HTMLElement).closest("video")) return
              const end = event.changedTouches[0]?.clientX ?? start
              const dx = end - start
              if (Math.abs(dx) < 56) return
              step(dx < 0 ? 1 : -1)
            }}
          >
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-4 pt-3 sm:px-6 sm:pb-6">
              <div className="flex items-center justify-between gap-3 text-cream-100">
                <p className="text-sm text-cream-200/90">
                  <span className="font-semibold tabular-nums">
                    {(active ?? 0) + 1} / {visible.length}
                  </span>
                  <span className="mx-2 text-cream-200/40" aria-hidden="true">
                    ·
                  </span>
                  {current.group}
                  {current.kind === "video" && current.duration ? (
                    <span className="ml-2 rounded-full bg-cream-50/10 px-2 py-0.5 text-xs tabular-nums">
                      {formatClipDuration(current.duration)}
                    </span>
                  ) : null}
                </p>
                <button
                  ref={closeRef}
                  type="button"
                  aria-label="Close gallery viewer"
                  onClick={() => setActive(null)}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cream-100/30 text-cream-50 transition hover:bg-cream-50/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center py-3 sm:py-4">
                <button
                  type="button"
                  aria-label="Previous item"
                  onClick={() => step(-1)}
                  className="absolute left-0 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream-100/25 bg-forest-950/60 text-cream-50 backdrop-blur-sm transition hover:bg-cream-50/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100 sm:inline-flex"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>

                <div
                  className={cn(
                    "relative h-[68dvh] w-full sm:h-[72dvh]",
                    portrait ? "max-w-md" : "max-w-5xl"
                  )}
                >
                  {current.kind === "video" ? (
                    <video
                      key={current.key}
                      src={current.fullUrl}
                      poster={current.posterFull ?? current.poster}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      className="h-full w-full rounded-2xl object-contain shadow-2xl"
                    />
                  ) : current.imageSrc ? (
                    <Photo
                      src={current.imageSrc}
                      alt={current.alt}
                      sizes="90vw"
                      contain
                      priority
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={current.fullUrl ?? current.thumbUrl}
                      alt={current.alt}
                      className="h-full w-full rounded-2xl object-contain"
                    />
                  )}
                </div>

                <button
                  type="button"
                  aria-label="Next item"
                  onClick={() => step(1)}
                  className="absolute right-0 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream-100/25 bg-forest-950/60 text-cream-50 backdrop-blur-sm transition hover:bg-cream-50/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100 sm:inline-flex"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-3 text-cream-100">
                <p className="min-w-0 flex-1 text-sm leading-snug sm:text-base">
                  {current.caption || "Farm update"}
                </p>
                <div className="flex shrink-0 gap-2 sm:hidden">
                  <button
                    type="button"
                    aria-label="Previous item"
                    onClick={() => step(-1)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cream-100/30 transition hover:bg-cream-50/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next item"
                    onClick={() => step(1)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cream-100/30 transition hover:bg-cream-50/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-center text-xs text-cream-200/60 sm:hidden">
                Swipe to browse
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
