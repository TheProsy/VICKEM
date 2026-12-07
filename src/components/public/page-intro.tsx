import { Backdrop3D, HenIcon } from "@/components/public/chicken-icons"

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string
  title: string
  description?: string
}) {
  return (
    <section className="relative overflow-hidden border-b border-forest-100 bg-mint-50">
      <Backdrop3D variant="mint" />
      <div className="animate-fade-up relative z-10 mx-auto max-w-6xl px-5 py-14 sm:py-16 lg:px-8">
        {eyebrow && (
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-forest-200/80 bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-harvest-700 backdrop-blur-sm">
            <HenIcon className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-3xl font-display text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal-700 sm:text-lg">
            {description}
          </p>
        )}
      </div>
    </section>
  )
}
