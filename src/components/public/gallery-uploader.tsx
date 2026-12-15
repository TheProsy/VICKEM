"use client"

import { useRef, useState } from "react"
import { ImagePlus, Loader2, Trash2, Upload, Video, X } from "lucide-react"
import {
  GALLERY_GROUPS,
  galleryMediaFromUpload,
  type GalleryGroup,
  type GalleryMedia,
} from "@/lib/gallery"

const IMAGE_LIMIT = 10 * 1024 * 1024
const VIDEO_LIMIT = 100 * 1024 * 1024
const MAX_FILES = 10

type Props = {
  getToken: () => Promise<string | null>
  ownerName: string
  onUploaded: (items: GalleryMedia[]) => void
}

type SignResponse = {
  ok?: boolean
  error?: string
  cloudName?: string
  apiKey?: string
  timestamp?: number
  signature?: string
  tags?: string
  context?: string
  uploadUrl?: string
}

function kindOf(file: File): "image" | "video" | null {
  if (file.type.startsWith("image/")) return "image"
  if (file.type.startsWith("video/")) return "video"
  const name = file.name.toLowerCase()
  if (/\.(jpe?g|png|webp|gif|heic|heif|avif)$/.test(name)) return "image"
  if (/\.(mp4|mov|m4v|webm|ogv|avi|3gp)$/.test(name)) return "video"
  return null
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function uploadWithProgress(
  url: string,
  form: FormData,
  onProgress: (percent: number) => void
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", url)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }
    xhr.onload = () => {
      let payload: unknown = null
      try {
        payload = JSON.parse(xhr.responseText)
      } catch {
        payload = null
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload)
        return
      }
      const reason =
        payload && typeof payload === "object"
          ? (payload as { error?: { message?: string } }).error?.message
          : undefined
      reject(new Error(reason || `Upload failed (code ${xhr.status}).`))
    }
    xhr.onerror = () =>
      reject(new Error("Network error during upload. Check your connection and try again."))
    xhr.send(form)
  })
}

export function GalleryUploader({ getToken, ownerName, onUploaded }: Props) {
  const [open, setOpen] = useState(false)
  const [group, setGroup] = useState<GalleryGroup>("Farm")
  const [caption, setCaption] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [step, setStep] = useState("")
  const [error, setError] = useState("")
  const [done, setDone] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const addFiles = (list: FileList | null) => {
    setError("")
    setDone("")
    if (!list) return
    const next: File[] = []
    for (const file of Array.from(list)) {
      const kind = kindOf(file)
      if (!kind) {
        setError(`"${file.name}" is not a photo or video.`)
        continue
      }
      const limit = kind === "video" ? VIDEO_LIMIT : IMAGE_LIMIT
      if (file.size > limit) {
        setError(
          `"${file.name}" is too large. ${
            kind === "video" ? "Videos" : "Photos"
          } can be up to ${formatSize(limit)} each.`
        )
        continue
      }
      next.push(file)
    }
    setFiles((current) => [...current, ...next].slice(0, MAX_FILES))
    if (inputRef.current) inputRef.current.value = ""
  }

  const upload = async () => {
    if (files.length === 0) {
      setError("Choose at least one photo or video first.")
      return
    }
    setBusy(true)
    setError("")
    setDone("")
    setProgress(0)
    const uploaded: GalleryMedia[] = []

    try {
      const token = await getToken()
      if (!token) throw new Error("Your sign-in has expired. Sign in again and retry.")

      for (let index = 0; index < files.length; index++) {
        const file = files[index]
        setStep(`Uploading ${index + 1} of ${files.length}...`)

        const signRes = await fetch("/api/gallery/sign", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ group, caption }),
        })
        const sign = (await signRes.json().catch(() => ({}))) as SignResponse
        if (
          !signRes.ok ||
          !sign.uploadUrl ||
          !sign.apiKey ||
          !sign.signature ||
          !sign.timestamp ||
          !sign.cloudName
        ) {
          throw new Error(sign.error || "Could not start the upload. Please try again.")
        }

        const form = new FormData()
        form.append("file", file)
        form.append("api_key", sign.apiKey)
        form.append("timestamp", String(sign.timestamp))
        form.append("signature", sign.signature)
        if (sign.tags) form.append("tags", sign.tags)
        if (sign.context) form.append("context", sign.context)

        const payload = await uploadWithProgress(sign.uploadUrl, form, setProgress)
        const media = galleryMediaFromUpload(payload, sign.cloudName, group, caption)
        if (!media) {
          throw new Error(`"${file.name}" uploaded but could not be added to the gallery.`)
        }
        uploaded.push(media)
      }

      await fetch("/api/gallery/refresh", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined)

      onUploaded(uploaded)
      setDone(
        `${uploaded.length} ${uploaded.length === 1 ? "item" : "items"} added to the gallery.`
      )
      setFiles([])
      setCaption("")
    } catch (err) {
      if (uploaded.length > 0) onUploaded(uploaded)
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.")
    } finally {
      setBusy(false)
      setStep("")
      setProgress(0)
    }
  }

  return (
    <section className="mb-6 rounded-2xl border border-dashed border-forest-300 bg-mint-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-forest-900">Owner tools</p>
          <p className="text-xs text-forest-700">
            Signed in as {ownerName}. Add photos and short videos to the public gallery.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          disabled={busy}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-forest-900 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {open ? <X className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
          {open ? "Close" : "Add photos & videos"}
        </button>
      </div>

      {open && (
        <div className="mt-4 grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-forest-900">Gallery section</span>
              <select
                value={group}
                onChange={(event) => setGroup(event.target.value as GalleryGroup)}
                disabled={busy}
                className="rounded-lg border border-forest-200 bg-white px-3 py-2.5 text-sm text-charcoal-900 focus:border-forest-500 focus:outline-none"
              >
                {GALLERY_GROUPS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-forest-900">Caption (optional)</span>
              <input
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
                maxLength={120}
                disabled={busy}
                placeholder="e.g. Morning collection from the layer house"
                className="rounded-lg border border-forest-200 bg-white px-3 py-2.5 text-sm text-charcoal-900 focus:border-forest-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              disabled={busy}
              onChange={(event) => addFiles(event.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-forest-300 bg-white px-4 py-2 text-sm font-semibold text-forest-900 hover:border-forest-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              Choose files
            </button>
            <span className="text-xs text-forest-700">
              Up to {MAX_FILES} files. Photos up to 10 MB, videos up to 100 MB (a short clip).
            </span>
          </div>

          {files.length > 0 && (
            <ul className="grid gap-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-forest-100 bg-white px-3 py-2 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {kindOf(file) === "video" ? (
                      <Video className="h-4 w-4 shrink-0 text-forest-700" />
                    ) : (
                      <ImagePlus className="h-4 w-4 shrink-0 text-forest-700" />
                    )}
                    <span className="truncate text-charcoal-800">{file.name}</span>
                    <span className="shrink-0 text-xs text-stone-500">
                      {formatSize(file.size)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFiles((current) => current.filter((_, item) => item !== index))
                    }
                    disabled={busy}
                    aria-label={`Remove ${file.name}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {busy && (
            <div className="grid gap-2">
              <div className="flex items-center gap-2 text-sm text-forest-800">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{step}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-forest-100">
                <div
                  className="h-full rounded-full bg-forest-700 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-700">{error}</p>}
          {done && <p className="text-sm font-medium text-forest-800">{done}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={upload}
              disabled={busy || files.length === 0}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-forest-900 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {busy ? "Uploading..." : `Upload ${files.length || ""}`.trim()}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
