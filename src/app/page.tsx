import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardCheck,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  VolumeX,
} from "lucide-react"
import { PublicShell } from "@/components/public/public-shell"
import { AvailabilityStrip } from "@/components/public/availability-strip"
import { Photo } from "@/components/public/photo"
import { FarmVideo } from "@/components/public/farm-video"
import {
  Backdrop3D,
  EggBasketIcon,
  HenIcon,
  RoosterIcon,
} from "@/components/public/chicken-icons"
import { EnquiryForm } from "@/components/public/enquiry-form"
import { photoBySlug, videoBySlug } from "@/lib/farm-media"
import { mapsHref, site, telHref, whatsappHref } from "@/lib/site"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: {
    absolute: "VICKEM Farms Ltd — Fresh Eggs & Quality Poultry in Ajaokuta LGA, Kogi State",
  },
  description: site.description,
}

const steps = [
  {
    title: "Choose a product",
    body: "Tell us whether you need eggs or live birds, and the quantity you have in mind.",
  },
  {
    title: "Send an enquiry",
    body: "Use the form, call, or message us on WhatsApp. This is a request, not an order.",
  },
  {
    title: "Confirm availability",
    body: "We check current stock and confirm the price, packaging and timing with you.",
  },
  {
    title: "Agree collection",
    body: "Collect from the farm or agree delivery details before payment and handover.",
  },
]

const reasons = [
  {
    icon: ClipboardCheck,
    title: "Recorded, not guessed",
    body: "Egg collections, feed issues and bird movements are written into the farm's digital records, not left to memory.",
  },
  {
    icon: ShieldCheck,
    title: "Confirm before you commit",
    body: "We confirm availability and price with you before a sale. A website enquiry never reserves stock by itself.",
  },
  {
    icon: Truck,
    title: "Practical collection or delivery",
    body: "Pick up at the farm or discuss delivery. We agree the arrangement that works for your order.",
  },
  {
    icon: MessageCircle,
    title: "A direct line to the farm",
    body: "Reach the people who actually handle the birds and the eggs — not a call centre.",
  },
]

const heroVideo = videoBySlug("layer-house-wide")

const motionClips = [
  { video: videoBySlug("hens-feeding-close"), label: "Daily care" },
  { video: videoBySlug("attendant-at-work"), label: "On rounds" },
  { video: videoBySlug("eggs-trays-pan"), label: "Egg collection" },
]

const mosaic = [
  {
    photo: photoBySlug("layer-house-rows"),
    sizes: "(min-width: 1024px) 55vw, 100vw",
    className: "col-span-2 aspect-[16/10]",
  },
  {
    photo: photoBySlug("hen-portrait"),
    sizes: "(min-width: 1024px) 27vw, 50vw",
    className: "aspect-[3/4]",
  },
  {
    photo: photoBySlug("hens-feeding"),
    sizes: "(min-width: 1024px) 27vw, 50vw",
    className: "aspect-[3/4]",
  },
  {
    photo: photoBySlug("eggs-trays-stacked"),
    sizes: "(min-width: 1024px) 55vw, 100vw",
    className: "col-span-2 aspect-[16/9]",
  },
]

export default function HomePage() {
  return (
    <PublicShell>
      <section className="relative isolate flex min-h-[92svh] flex-col overflow-hidden bg-forest-950 text-cream-50 lg:min-h-[720px]">
        <div className="absolute inset-0" aria-hidden="true">
          <FarmVideo
            src={heroVideo.src}
            poster={heroVideo.poster}
            posterSmall={heroVideo.posterSmall}
            alt={heroVideo.alt}
            priority
            className="h-full w-full"
            videoClassName="scale-[1.03]"
            toggleClassName="right-4 top-4 bottom-auto sm:right-6 sm:top-6"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/65 to-forest-950/25"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/45 to-transparent"
          aria-hidden="true"
        />
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden="true" />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-5 pb-14 pt-28 sm:pb-16 lg:justify-center lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="max-w-2xl animate-fade-up">
              <div className="flex flex-wrap items-center gap-2">
                <p className="inline-flex items-center gap-2 rounded-full border border-cream-100/20 bg-forest-950/40 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cream-100 backdrop-blur-sm sm:text-xs">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-harvest-400 opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-harvest-400" />
                  </span>
                  Poultry farm · Ajaokuta LGA, Kogi State
                </p>
                <p className="inline-flex items-center gap-1.5 rounded-full border border-cream-100/15 bg-forest-950/35 px-3 py-1 text-[11px] font-medium text-cream-200/80 backdrop-blur-sm">
                  <VolumeX className="h-3.5 w-3.5 text-harvest-300" aria-hidden="true" />
                  Silent farm clip · {heroVideo.caption}
                </p>
              </div>
              <h1 className="mt-5 text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-cream-50 sm:text-5xl lg:text-[3.6rem]">
                Fresh eggs. Quality poultry.{" "}
                <span className="font-serif-accent block text-harvest-300">
                  A farm you can talk to.
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-cream-200/85 sm:text-lg">
                VICKEM Farms Ltd — a registered limited liability company — supplies table
                eggs and live poultry from Golden Quarry Road, Elaite, Ajaokuta LGA. Tell us
                what you need — we confirm current availability and price directly with you.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-harvest-500 px-6 py-3 text-sm font-bold text-forest-950 shadow-lg shadow-harvest-500/20 transition hover:bg-harvest-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
                >
                  Enquire about products <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/our-farm"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-cream-100/30 bg-cream-50/10 px-6 py-3 text-sm font-semibold text-cream-50 backdrop-blur-sm transition hover:bg-cream-50/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-100 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
                >
                  Explore the farm
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-cream-200/85">
                <a href={telHref()} className="inline-flex items-center gap-1.5 hover:text-white">
                  <Phone className="h-4 w-4 text-harvest-300" aria-hidden="true" /> {site.phone}
                </a>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 text-harvest-300" aria-hidden="true" /> WhatsApp
                </a>
                <a
                  href={mapsHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <MapPin className="h-4 w-4 text-harvest-300" aria-hidden="true" /> Golden Quarry Road, Elaite
                </a>
              </div>
            </div>

            <div className="hidden animate-fade-up-delay-2 lg:block">
              <div className="rounded-[1.75rem] border border-cream-100/15 bg-forest-950/45 p-6 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-300">
                    What we sell
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream-50/10 text-harvest-300">
                    <EggBasketIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 font-display text-2xl font-bold text-cream-50">
                  Table eggs & live poultry
                </p>
                <p className="mt-1 text-sm text-cream-200/75">
                  Layers · Broilers · Noilers · Trays & crates
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link
                    href="/products#eggs"
                    className="inline-flex min-h-11 items-center justify-between gap-2 rounded-xl border border-cream-100/15 bg-cream-50/5 px-3.5 text-sm font-semibold text-cream-50 transition hover:bg-cream-50/15"
                  >
                    Fresh eggs <ArrowUpRight className="h-4 w-4 text-harvest-300" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/products#birds"
                    className="inline-flex min-h-11 items-center justify-between gap-2 rounded-xl border border-cream-100/15 bg-cream-50/5 px-3.5 text-sm font-semibold text-cream-50 transition hover:bg-cream-50/15"
                  >
                    Live birds <ArrowUpRight className="h-4 w-4 text-harvest-300" aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-cream-100/10 bg-forest-950/35 px-4 py-3 text-xs text-cream-200/80 backdrop-blur-md">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-harvest-500/15 text-harvest-300">
                  <HenIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p>
                  <span className="font-semibold text-cream-50">{site.legalName}</span> ·{" "}
                  {site.legalStatus} · {site.rcNumber}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AvailabilityStrip />

      <section className="border-b border-forest-100 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
                Our products
              </p>
              <h2 className="mt-2 text-balance font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
                Two things, <span className="font-serif-accent text-forest-700">done properly.</span>
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-950 hover:underline"
            >
              See product details <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 sm:gap-6">
            {site.products.map((product, index) => (
              <article
                key={product.id}
                className="card-3d group overflow-hidden rounded-[1.75rem] border border-forest-100 bg-cream-50 shadow-sm"
              >
                <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
                  <Photo
                    src={product.image}
                    alt={product.alt}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/55 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/50 bg-white/90 text-forest-800 shadow-sm backdrop-blur-sm">
                    {product.id === "eggs" ? (
                      <EggBasketIcon className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <RoosterIcon className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <p className="absolute bottom-3 left-4 text-[11px] font-bold uppercase tracking-[0.18em] text-cream-100">
                    0{index + 1} · {product.detail}
                  </p>
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="font-display text-2xl font-bold text-forest-900">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {product.summary}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/products#${product.id}`}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline"
                    >
                      Ask about availability <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest-950 py-16 text-cream-50 sm:py-20">
        <Backdrop3D variant="forest" />
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-300">
                Farm in motion
              </p>
              <h2 className="mt-2 text-balance font-display text-3xl font-extrabold text-cream-50 sm:text-4xl">
                Step inside the layer house.{" "}
                <span className="font-serif-accent text-harvest-300">Silent, real clips.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-cream-200/75 sm:text-base">
                Short muted clips from our daily rounds — feeding, egg collection and house
                checks. Every clip plays without sound and pauses with one tap.
              </p>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-harvest-300 hover:text-harvest-200"
            >
              Browse all media <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 no-scrollbar sm:mx-0 sm:px-0 lg:grid lg:grid-cols-[1.4fr_1fr_1fr] lg:items-stretch lg:overflow-visible">
            {motionClips.map(({ video, label }) => (
              <article
                key={video.slug}
                className="w-[82vw] shrink-0 snap-center overflow-hidden rounded-[1.5rem] border border-cream-100/10 bg-forest-900 shadow-xl sm:w-[60vw] lg:w-auto"
              >
                <FarmVideo
                  src={video.src}
                  poster={video.poster}
                  posterSmall={video.posterSmall}
                  alt={video.alt}
                  badge="Silent clip"
                  className="aspect-[4/3] lg:aspect-auto lg:h-[430px]"
                >
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/10 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-16">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-harvest-300">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-medium leading-snug text-cream-50">
                      {video.caption}
                    </p>
                  </div>
                </FarmVideo>
              </article>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-cream-200/50 lg:hidden">
            Swipe to see more clips
          </p>
        </div>
      </section>

      <section className="relative overflow-hidden py-16 sm:py-20">
        <Backdrop3D variant="cream" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
              A look at the farm
            </p>
            <h2 className="mt-2 text-balance font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
              Daily care, <span className="font-serif-accent text-forest-700">visible records.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-700">
              Our flocks are kept in poultry houses at Elaite, Ajaokuta LGA. Eggs are
              collected and graded daily, and feed, health observations and bird
              movements are recorded as part of the farm&apos;s routine.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-charcoal-700">
              <li className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-harvest-500" aria-hidden="true" />
                Layers, broilers and noilers, managed by batch.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-harvest-500" aria-hidden="true" />
                Eggs graded before packing in trays or crates.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-harvest-500" aria-hidden="true" />
                Enquiries answered by the people who work on the farm.
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/our-farm"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
              >
                More about the farm
              </Link>
              <Link
                href="/gallery"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:border-forest-500"
              >
                View gallery
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {mosaic.map(({ photo, sizes, className }) => (
              <figure
                key={photo.slug}
                className={cn(
                  "group relative overflow-hidden rounded-[1.5rem] border border-forest-100 bg-mint-100 shadow-sm",
                  className
                )}
              >
                <Photo
                  src={photo.src}
                  alt={photo.alt}
                  sizes={sizes}
                  className="transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-harvest-300">
                    {photo.group}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs font-medium leading-snug text-cream-50 sm:text-sm">
                    {photo.caption}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-forest-100 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
            Why buy from VICKEM Farms Ltd
          </p>
          <h2 className="mt-2 max-w-2xl text-balance font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
            A straightforward <span className="font-serif-accent text-forest-700">farm relationship.</span>
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason, index) => (
              <div
                key={reason.title}
                className="card-3d relative rounded-[1.5rem] border border-forest-100 bg-cream-50 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-100 text-forest-800">
                    <reason.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-xs font-extrabold tracking-widest text-harvest-600">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-forest-900">
                  {reason.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                  {reason.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-16 sm:py-20">
        <Backdrop3D variant="cream" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
                How to enquire
              </p>
              <h2 className="mt-2 text-balance font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
                Four clear <span className="font-serif-accent text-forest-700">steps.</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-charcoal-700">
                We keep ordering simple and honest. An enquiry starts a conversation;
                it does not confirm an order or reserve stock.
              </p>
              <ol className="mt-6 space-y-4">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-900 text-sm font-bold text-cream-50">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-forest-900">{step.title}</p>
                      <p className="text-sm text-stone-600">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Message on WhatsApp
                </a>
                <a
                  href={telHref()}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:border-forest-500"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" /> Call the farm
                </a>
              </div>
            </div>
            <EnquiryForm />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-forest-100 bg-forest-900 py-12 text-cream-100">
        <Backdrop3D variant="forest" />
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-6 px-5 sm:grid-cols-2 sm:items-center lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold">Visit VICKEM Farms Ltd</h2>
            <p className="mt-1 text-sm text-cream-200/80">
              {site.address.street}, {site.address.city}, {site.address.state},
              Nigeria. {site.visitNote}
            </p>
            <p className="mt-1 text-xs text-cream-200/60">
              {site.legalName} is a {site.legalStatus.toLowerCase()} ({site.rcNumber}).
            </p>
          </div>
          <div className="flex flex-wrap gap-3 sm:justify-end">
            <a
              href={mapsHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-harvest-500 px-5 py-2.5 text-sm font-semibold text-forest-950 transition hover:bg-harvest-400"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" /> Get directions
            </a>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-cream-200/40 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-white/10"
            >
              Contact the farm
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  )
}
