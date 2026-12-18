import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Info } from "lucide-react"
import { PublicShell } from "@/components/public/public-shell"
import { AvailabilityStrip } from "@/components/public/availability-strip"
import { CrateCalculator } from "@/components/public/crate-calculator"
import { PageIntro } from "@/components/public/page-intro"
import {
  ChickIcon,
  EggBasketIcon,
  HenIcon,
  RoosterIcon,
} from "@/components/public/chicken-icons"
import { Photo } from "@/components/public/photo"
import { FarmVideo } from "@/components/public/farm-video"
import { PriceList } from "@/components/public/price-list"
import { EnquiryForm } from "@/components/public/enquiry-form"
import { photoBySlug, videoBySlug } from "@/lib/farm-media"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "Products — Eggs & Live Birds",
  description:
    "Fresh table eggs by tray or crate, and live layers, broilers and noilers from VICKEM Farms Ltd in Elaite, Ajaokuta LGA, Kogi State. Confirm availability and current pricing with the farm.",
}

const birdTypes = [
  {
    name: "Layers",
    icon: HenIcon,
    body: "Mature hens kept for egg production. Ask about current live weight and the batch available.",
  },
  {
    name: "Broilers",
    icon: RoosterIcon,
    body: "Birds raised for meat. Confirm the current batch size and the best collection date with us.",
  },
  {
    name: "Noilers",
    icon: ChickIcon,
    body: "Dual-purpose birds raised on the farm. Availability varies, so please enquire first.",
  },
]

const introPhoto = photoBySlug("eggs-trays-stacked")
const eggsHero = photoBySlug("eggs-trays-close")
const eggsDetail = photoBySlug("eggs-trays-detail")
const eggsClip = videoBySlug("eggs-trays-pan")
const birdsHero = photoBySlug("layer-house-rows")
const birdsDetail = photoBySlug("white-birds-close")
const birdsClip = videoBySlug("hens-house-close")

export default function ProductsPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="Our products"
        title="Eggs and live poultry, confirmed before you buy."
        description="We sell what is actually on the farm. Availability and price are confirmed by staff before an order is agreed — the website does not reserve stock."
        image={introPhoto.src}
        imageAlt={introPhoto.alt}
      />

      <AvailabilityStrip />

      <section
        id="eggs"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 lg:px-8 lg:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-12">
          <div className="grid gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm">
              <Photo
                src={eggsHero.src}
                alt={eggsHero.alt}
                sizes="(min-width: 1024px) 50vw, 100vw"
                priority
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FarmVideo
                src={eggsClip.src}
                poster={eggsClip.poster}
                posterSmall={eggsClip.posterSmall}
                alt={eggsClip.alt}
                badge="Silent clip"
                className="aspect-[4/3] rounded-[1.75rem] border border-forest-100 shadow-sm"
              />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm">
                <Photo
                  src={eggsDetail.src}
                  alt={eggsDetail.alt}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
              </div>
            </div>
          </div>
          <div className="lg:pt-2">
            <p className="inline-flex items-center gap-2 rounded-full bg-mint-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-800">
              <EggBasketIcon className="h-4 w-4" aria-hidden="true" /> Fresh Eggs
            </p>
            <h2 className="mt-3 text-balance font-display text-2xl font-extrabold text-forest-900 sm:text-3xl">
              Table eggs, <span className="font-serif-accent text-forest-700">graded and packed.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-charcoal-700">
              Eggs are collected daily and graded before packing. Ask us about
              current tray and crate availability. Sizes and packaging are confirmed
              at the time of your enquiry.
            </p>
            <div className="mt-5">
              <PriceList />
            </div>
            <Link
              href="#enquire"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
            >
              Ask about eggs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="birds"
        className="scroll-mt-24 border-y border-forest-100 bg-white py-14 lg:py-16"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-5 lg:grid-cols-2 lg:items-start lg:gap-12 lg:px-8">
          <div className="order-2 lg:order-1 lg:pt-2">
            <p className="inline-flex items-center gap-2 rounded-full bg-harvest-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-harvest-800">
              <RoosterIcon className="h-4 w-4" aria-hidden="true" /> Live Birds
            </p>
            <h2 className="mt-3 text-balance font-display text-2xl font-extrabold text-forest-900 sm:text-3xl">
              Poultry, <span className="font-serif-accent text-forest-700">sold per bird.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-charcoal-700">
              Live birds are sold by arrangement. Tell us the type and quantity you
              need; we will confirm which batch is available and the current price
              per bird before you commit.
            </p>
            <div className="mt-5 grid gap-3">
              {birdTypes.map((type) => (
                <div
                  key={type.name}
                  className="card-3d flex items-start gap-3 rounded-2xl border border-forest-100 bg-cream-50 p-4"
                >
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-900/5 text-forest-800">
                    <type.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-forest-900">{type.name}</p>
                    <p className="mt-1 text-sm text-stone-600">{type.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="#enquire"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
            >
              Ask about live birds <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="order-1 grid gap-4 lg:order-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm">
              <Photo
                src={birdsHero.src}
                alt={birdsHero.alt}
                sizes="(min-width: 1024px) 50vw, 100vw"
                priority
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm">
                <Photo
                  src={birdsDetail.src}
                  alt={birdsDetail.alt}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
              </div>
              <FarmVideo
                src={birdsClip.src}
                poster={birdsClip.poster}
                posterSmall={birdsClip.posterSmall}
                alt={birdsClip.alt}
                badge="Silent clip"
                className="aspect-[4/3] rounded-[1.75rem] border border-forest-100 shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-8 px-5 py-14 lg:px-8">
        <CrateCalculator />
        <div className="flex items-start gap-3 rounded-2xl border border-forest-100 bg-mint-50 p-4 text-sm text-forest-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            {site.visitNote} Prices shown anywhere on this site are indicative;
            staff confirm the final price, packaging and availability for every
            order.
          </p>
        </div>
        <div id="enquire" className="scroll-mt-24">
          <EnquiryForm
            heading="Ask about eggs or live birds"
            intro="Tell us what you need and we will confirm what is available, the current price and collection or delivery options."
          />
        </div>
      </section>
    </PublicShell>
  )
}
