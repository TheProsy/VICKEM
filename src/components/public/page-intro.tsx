import { Backdrop3D, HenIcon } from "@/components/public/chicken-icons"
import { Photo } from "./photo"

export function PageIntro({
  eyebrow,
  title,
  description,
  image,
  imageAlt = "",
}: {
  eyebrow?: string
  title: string
  description?: string
  image?: string
  imageAlt?: string
}) {
  return (
    <section className="relative overflow-hidden bg-forest-950 text-cream-50">
      {image && (
        <div className="absolute inset-0" aria-hidden="true">
          <Photo src={image} alt={imageAlt} sizes="100vw" priority />
        </div>
      )}
      <div
        className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-forest-900/35"
        aria-hidden="true"
      />
      <div className="bg-grain absolute inset-0 opacity-[0.07]" aria-hidden="true" />
      <Backdrop3D variant="cta" />
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-12 sm:py-16 lg:px-8 lg:py-20">
        <div className="animate-fade-up max-w-3xl">
          {eyebrow && (
            <p className="inline-flex items-center gap-2 rounded-full border border-cream-100/20 bg-cream-50/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-harvest-300 backdrop-blur-sm">
              <HenIcon className="h-3.5 w-3.5 text-harvest-300" aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h1 className="mt-4 text-balance font-display text-3xl font-extrabold tracking-tight text-cream-50 sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream-200/85 sm:text-lg">
              {description}
            </p>
          )}
        </div>
      </div>
      <div
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-harvest-400/70 to-transparent"
        aria-hidden="true"
      />
    </section>
  )
}
