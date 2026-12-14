/* eslint-disable @next/next/no-img-element */
import { photoFor } from "@/lib/photos"
import { cn } from "@/lib/utils"

export function Photo({
  src,
  alt,
  sizes,
  className,
  priority = false,
  contain = false,
}: {
  src: string
  alt: string
  sizes: string
  className?: string
  priority?: boolean
  contain?: boolean
}) {
  const photo = photoFor(src)
  return (
    <img
      src={photo.fallback}
      srcSet={photo.srcSet}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={cn("absolute inset-0 h-full w-full", contain ? "object-contain" : "object-cover", className)}
      style={{
        backgroundColor: "#f6f3ec",
        backgroundImage: `url("${photo.blur}")`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    />
  )
}
