import type { Metadata } from "next"
import Link from "next/link"
import { CalendarCheck, MapPin, ShieldCheck } from "lucide-react"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import {
  Backdrop3D,
  ChickIcon,
  HenIcon,
  RoosterIcon,
} from "@/components/public/chicken-icons"
import { Photo } from "@/components/public/photo"
import { FarmVideo } from "@/components/public/farm-video"
import { photoBySlug, videoBySlug } from "@/lib/farm-media"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "Our Farm",
  description:
    "A look at VICKEM Farms Ltd's poultry operation at Elaite, Ajaokuta LGA, Kogi State: layers, broilers and noilers, daily egg collection and careful record keeping.",
}

const introPhoto = photoBySlug("layer-house-view")
const housePhoto = photoBySlug("layer-house-rows")
const feedingPhoto = photoBySlug("hens-feeding")
const eggsPhoto = photoBySlug("eggs-trays-stacked")
const birdsPhoto = photoBySlug("white-birds-close")
const houseClip = videoBySlug("layer-house-pan")
const cagesClip = videoBySlug("cages-close-pan")

const portraitClips = [
  videoBySlug("farm-walkthrough"),
  videoBySlug("hen-vertical"),
  videoBySlug("hen-blue-light"),
  videoBySlug("hens-vertical-close"),
]

export default function OurFarmPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="Our farm"
        title="A small farm run with real routines."
        description="VICKEM Farms Ltd, a registered limited liability company (RC 1445968), operates poultry houses on Golden Quarry Road, Elaite, Ajaokuta LGA. Our work is organised around daily care, egg collection and clear records."
        image={introPhoto.src}
        imageAlt={introPhoto.alt}
      />

      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-4 lg:grid-cols-3 lg:items-stretch">
          <figure className="relative aspect-[16/11] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm lg:col-span-2 lg:aspect-auto lg:min-h-[400px]">
            <Photo
              src={housePhoto.src}
              alt={housePhoto.alt}
              sizes="(min-width: 1024px) 66vw, 100vw"
              priority
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/80 via-forest-950/20 to-transparent p-4 text-sm font-medium text-cream-50 sm:p-5">
              {housePhoto.caption}
            </figcaption>
          </figure>
          <figure className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm lg:aspect-auto">
            <Photo
              src={feedingPhoto.src}
              alt={feedingPhoto.alt}
              sizes="(min-width: 1024px) 33vw, 100vw"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/80 via-forest-950/20 to-transparent p-4 text-sm font-medium text-cream-50">
              {feedingPhoto.caption}
            </figcaption>
          </figure>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <FarmVideo
            src={houseClip.src}
            poster={houseClip.poster}
            posterSmall={houseClip.posterSmall}
            alt={houseClip.alt}
            badge="Silent clip"
            className="aspect-[16/10] rounded-[1.75rem] border border-forest-100 shadow-sm"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/10 to-transparent"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-16">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-harvest-300">
                {houseClip.group}
              </p>
              <p className="mt-1 text-sm font-medium text-cream-50">{houseClip.caption}</p>
            </div>
          </FarmVideo>
          <figure className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm lg:aspect-auto">
            <Photo
              src={eggsPhoto.src}
              alt={eggsPhoto.alt}
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/80 via-forest-950/20 to-transparent p-4 text-sm font-medium text-cream-50">
              {eggsPhoto.caption}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-y border-forest-100 bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 md:grid-cols-3 lg:px-8">
          <div className="card-3d rounded-[1.5rem] border border-forest-100 bg-cream-50 p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-100 text-forest-800">
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-forest-900">
              Daily rhythm
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Feeding, egg collection, health checks and clean water are part of
              every day, with significant observations recorded rather than left
              to memory.
            </p>
          </div>
          <div className="card-3d rounded-[1.5rem] border border-forest-100 bg-cream-50 p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-100 text-forest-800">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-forest-900">
              Batch by batch
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Birds are managed in batches by poultry house, so mortality, sales
              and health records stay connected to the right flock.
            </p>
          </div>
          <div className="card-3d rounded-[1.5rem] border border-forest-100 bg-cream-50 p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-100 text-forest-800">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-forest-900">
              Visit by arrangement
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {site.address.street}, {site.address.city}, {site.address.state}.{" "}
              {site.visitNote}
            </p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-14 sm:py-16">
        <Backdrop3D variant="cream" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-2 lg:gap-14 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
              What we raise
            </p>
            <h2 className="mt-2 text-balance font-display text-2xl font-extrabold text-forest-900 sm:text-3xl">
              Three kinds of poultry, <span className="font-serif-accent text-forest-700">kept by batch.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-charcoal-700">
              We keep three types of poultry. Availability changes with each batch,
              so always confirm before travelling or making plans.
            </p>
            <dl className="mt-5 space-y-3">
              {[
                { name: "Layers", Icon: HenIcon, body: "Kept for egg production; eggs collected and graded daily." },
                { name: "Broilers", Icon: RoosterIcon, body: "Raised for meat; sold live after their batch is confirmed." },
                { name: "Noilers", Icon: ChickIcon, body: "Dual-purpose birds; availability depends on the current batch." },
              ].map(({ name, Icon, body }) => (
                <div key={name} className="card-3d flex items-start gap-3 rounded-2xl border border-forest-100 bg-white p-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="font-semibold text-forest-900">{name}</dt>
                    <dd className="mt-0.5 text-sm text-stone-600">{body}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex min-h-11 items-center rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
              >
                View products
              </Link>
              <Link
                href="/gallery"
                className="inline-flex min-h-11 items-center rounded-xl border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:border-forest-500"
              >
                Photo gallery
              </Link>
            </div>
          </div>
          <div className="grid gap-4">
            <figure className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm">
              <Photo
                src={birdsPhoto.src}
                alt={birdsPhoto.alt}
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/80 via-forest-950/20 to-transparent p-4 text-sm font-medium text-cream-50">
                {birdsPhoto.caption}
              </figcaption>
            </figure>
            <FarmVideo
              src={cagesClip.src}
              poster={cagesClip.poster}
              posterSmall={cagesClip.posterSmall}
              alt={cagesClip.alt}
              badge="Silent clip"
              className="aspect-[16/9] rounded-[1.75rem] border border-forest-100 shadow-sm"
            >
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/10 to-transparent"
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-16">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-harvest-300">
                  {cagesClip.group}
                </p>
                <p className="mt-1 text-sm font-medium text-cream-50">{cagesClip.caption}</p>
              </div>
            </FarmVideo>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest-950 py-14 text-cream-50 sm:py-16">
        <Backdrop3D variant="forest" />
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-300">
                Inside the house
              </p>
              <h2 className="mt-2 text-balance font-display text-2xl font-extrabold text-cream-50 sm:text-3xl">
                Short clips from the daily walk-round.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cream-200/75">
                Recorded on the farm and always muted. Tap a clip to pause or replay.
              </p>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-harvest-300 hover:text-harvest-200"
            >
              All clips & photos →
            </Link>
          </div>

          <div className="-mx-5 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 no-scrollbar sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
            {portraitClips.map((clip) => (
              <article
                key={clip.slug}
                className="w-[64vw] max-w-[250px] shrink-0 snap-center overflow-hidden rounded-[1.5rem] border border-cream-100/10 bg-forest-900 shadow-xl sm:w-[240px] lg:w-auto lg:max-w-none"
              >
                <FarmVideo
                  src={clip.src}
                  poster={clip.poster}
                  posterSmall={clip.posterSmall}
                  alt={clip.alt}
                  badge="Silent"
                  className="aspect-[9/14]"
                >
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/90 via-forest-950/25 to-transparent p-4 pr-14 pt-12"
                    aria-hidden="true"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-14">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-harvest-300">
                      {clip.group}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-cream-50">
                      {clip.caption}
                    </p>
                  </div>
                </FarmVideo>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8">
        <div className="flex flex-col gap-4 rounded-[1.75rem] border border-forest-100 bg-mint-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="max-w-2xl text-sm leading-relaxed text-forest-900">
            Every photo and clip on this site was taken on the farm at Elaite. Ask the
            farm for current images of a batch before buying live birds, so you know
            exactly what is available on the day.
          </p>
          <Link
            href="/contact"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
          >
            Talk to the farm
          </Link>
        </div>
      </section>
    </PublicShell>
  )
}
