"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"

type FarmVideoProps = {
  src: string
  poster: string
  posterSmall?: string
  alt: string
  className?: string
  videoClassName?: string
  badge?: string
  priority?: boolean
  autoPlay?: boolean
  loop?: boolean
  controls?: boolean
  toggleClassName?: string
  children?: ReactNode
}

/**
 * Silent farm clip used across the public site.
 *
 * - Always muted (the published files contain no audio track at all) and
 *   inline on mobile browsers.
 * - Loads only when it scrolls near the viewport, and pauses/resumes with
 *   visibility so scrolling never wastes data or battery.
 * - Honours prefers-reduced-motion and Save-Data by showing the poster
 *   frame with a play button instead of autoplaying.
 */
export function FarmVideo({
  src,
  poster,
  posterSmall,
  alt,
  className,
  videoClassName,
  badge,
  priority = false,
  autoPlay = true,
  loop = true,
  controls = false,
  toggleClassName,
  children,
}: FarmVideoProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(priority)
  const [visible, setVisible] = useState(priority)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [userPlayed, setUserPlayed] = useState(false)
  const [calmMode, setCalmMode] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const update = () => setCalmMode(Boolean(reduced.matches || connection?.saveData))
    update()
    reduced.addEventListener?.("change", update)
    return () => reduced.removeEventListener?.("change", update)
  }, [])

  useEffect(() => {
    const node = wrapRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        if (entry.isIntersecting) setStarted(true)
      },
      { rootMargin: "240px 0px", threshold: 0.05 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const wantPlay =
    autoPlay &&
    visible &&
    !userPaused &&
    (userPlayed || !calmMode || controls)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
    if (!started) return
    if (controls) {
      if (autoPlay) void video.play().catch(() => undefined)
      return
    }
    if (wantPlay) {
      void video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }, [started, wantPlay, controls, autoPlay, src])

  const toggle = () => {
    if (wantPlay || playing) {
      setUserPaused(true)
      setUserPlayed(true)
    } else {
      setUserPaused(false)
      setUserPlayed(true)
    }
  }

  return (
    <div
      ref={wrapRef}
      className={cn(
        "group/farm-video relative overflow-hidden bg-forest-950",
        className
      )}
    >
      {/* Poster shows instantly (and is the mobile-first fallback). */}
      <img
        src={posterSmall ?? poster}
        alt={ready ? "" : alt}
        aria-hidden={ready}
        loading="eager"
        decoding="async"
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out",
          ready ? "opacity-0" : "opacity-100"
        )}
      />

      {started && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          aria-label={alt}
          muted
          loop={loop}
          playsInline
          preload={priority ? "auto" : "metadata"}
          controls={controls}
          disablePictureInPicture
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out",
            ready ? "opacity-100" : "opacity-0",
            videoClassName
          )}
          onLoadedData={() => setReady(true)}
          onCanPlay={() => setReady(true)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}

      {children}

      {badge && (
        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-forest-950/55 px-2.5 py-1 text-[11px] font-semibold text-cream-50 shadow-sm backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-harvest-400" aria-hidden="true" />
          {badge}
        </span>
      )}

      {!controls && (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing || wantPlay ? "Pause farm video" : "Play farm video"}
          className={cn(
            "absolute bottom-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest-950/60 text-cream-50 shadow-lg backdrop-blur-sm transition hover:bg-forest-950/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950",
            toggleClassName,
            calmMode && !userPlayed && "hidden"
          )}
        >
          {playing || wantPlay ? (
            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
          )}
        </button>
      )}

      {calmMode && !userPlayed && !controls && (
        <button
          type="button"
          onClick={() => {
            setUserPlayed(true)
            setUserPaused(false)
            setStarted(true)
          }}
          aria-label={`Play video: ${alt}`}
          className="absolute inset-0 z-20 flex items-center justify-center bg-forest-950/20 transition hover:bg-forest-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cream-100"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-950/65 text-cream-50 shadow-xl backdrop-blur-sm">
            <Play className="ml-1 h-6 w-6 fill-current" aria-hidden="true" />
          </span>
          <span className="sr-only">Play video</span>
        </button>
      )}
    </div>
  )
}
