import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ClipboardCheck,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react"
import { PublicShell } from "@/components/public/public-shell"
import { AvailabilityStrip } from "@/components/public/availability-strip"
import {
  Backdrop3D,
  EggBasketIcon,
  HenIcon,
  RoosterIcon,
} from "@/components/public/chicken-icons"
import { EnquiryForm } from "@/components/public/enquiry-form"
import { mapsHref, site, telHref, whatsappHref } from "@/lib/site"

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

export default function HomePage() {
  return (
    <PublicShell>
      <section className="relative overflow-hidden bg-cream-50">
        <Backdrop3D variant="hero" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8 lg:py-20">
          <div className="animate-fade-up max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest-800 shadow-sm backdrop-blur-sm">
              <HenIcon className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
              Poultry farm · Ajaokuta LGA, Kogi State
            </p>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-forest-900 sm:text-5xl lg:text-[3.4rem]">
              Fresh eggs. Quality poultry. A farm you can talk to.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-charcoal-700 sm:text-lg">
              VICKEM Farms Ltd — a registered limited liability company — supplies table
              eggs and live poultry from Golden Quarry Road, Elaite, Ajaokuta LGA. Tell us
              what you need — we confirm current availability and price directly with you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-forest-900 px-6 py-3 text-sm font-semibold text-cream-50 hover:bg-forest-800"
              >
                Enquire about products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/our-farm"
                className="inline-flex items-center gap-2 rounded-lg border border-forest-300 bg-white px-6 py-3 text-sm font-semibold text-forest-900 hover:border-forest-500"
              >
                Explore the farm
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-charcoal-600">
              <a href={telHref()} className="inline-flex items-center gap-1.5 hover:text-forest-900">
                <Phone className="h-4 w-4 text-forest-600" /> {site.phone}
              </a>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-forest-900"
              >
                <MessageCircle className="h-4 w-4 text-forest-600" /> WhatsApp
              </a>
              <a
                href={mapsHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-forest-900"
              >
                <MapPin className="h-4 w-4 text-forest-600" /> Golden Quarry Road, Elaite
              </a>
            </div>
          </div>

          <div className="relative animate-fade-up">
            <div className="card-3d relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-forest-200/80 bg-mint-100 shadow-xl sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src="/images/hero-hen.jpg"
                alt="A healthy brown hen at the farm"
                fill
                priority
                sizes="(min-width: 1024px) 44vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="animate-float-slow absolute -bottom-5 left-4 right-4 rounded-2xl border border-forest-100 bg-white/95 p-4 shadow-xl backdrop-blur sm:left-6 sm:right-auto sm:max-w-xs">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-harvest-700">
                  What we sell
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mint-100 text-forest-800">
                  <EggBasketIcon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1 font-display text-lg font-bold text-forest-900">
                Table eggs & live poultry
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Layers · Broilers · Noilers · Trays & crates
              </p>
            </div>
          </div>
        </div>
      </section>

      <AvailabilityStrip />

      <section className="border-y border-forest-100 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
                Our products
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
                Two things, done properly.
              </h2>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-forest-700 hover:underline"
            >
              See product details →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {site.products.map((product) => (
              <article
                key={product.id}
                className="card-3d group overflow-hidden rounded-2xl border border-forest-100 bg-cream-50"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={product.image}
                    alt={product.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/60 bg-white/90 text-forest-800 shadow-sm backdrop-blur-sm">
                    {product.id === "eggs" ? (
                      <EggBasketIcon className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <RoosterIcon className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-harvest-700">
                    {product.detail}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-forest-900">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {product.summary}
                  </p>
                  <Link
                    href="/contact"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline"
                  >
                    Ask about availability <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-16 sm:py-20">
        <Backdrop3D variant="cream" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
            Why buy from VICKEM Farms Ltd
          </p>
          <h2 className="mt-2 max-w-2xl font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
            A straightforward farm relationship.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason) => (
              <div
                key={reason.title}
                className="card-3d rounded-2xl border border-forest-100 bg-white p-5"
              >
                <reason.icon className="h-6 w-6 text-forest-600" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg font-bold text-forest-900">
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

      <section className="relative overflow-hidden bg-mint-50 py-16 sm:py-20">
        <Backdrop3D variant="mint" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-2 lg:px-8">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-2xl">
              <Image
                src="/images/house.jpg"
                alt="Hens inside a poultry house"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-2xl">
              <Image
                src="/images/eggs-close.jpg"
                alt="Fresh eggs in a tray"
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-2xl">
              <Image
                src="/images/feeding.jpg"
                alt="A farm attendant feeding chickens"
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest-700">
              A look at the farm
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
              Daily care, visible records.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-700">
              Our flocks are kept in poultry houses at Elaite, Ajaokuta LGA. Eggs are
              collected and graded daily, and feed, health observations and bird
              movements are recorded as part of the farm&apos;s routine.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-charcoal-700">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-harvest-500" />
                Layers, broilers and noilers, managed by batch.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-harvest-500" />
                Eggs graded before packing in trays or crates.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-harvest-500" />
                Enquiries answered by the people who work on the farm.
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/our-farm"
                className="rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-forest-800"
              >
                More about the farm
              </Link>
              <Link
                href="/gallery"
                className="rounded-lg border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 hover:border-forest-500"
              >
                View gallery
              </Link>
            </div>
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
              <h2 className="mt-2 font-display text-3xl font-extrabold text-forest-900 sm:text-4xl">
                Four clear steps.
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
                  className="inline-flex items-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-forest-800"
                >
                  <MessageCircle className="h-4 w-4" /> Message on WhatsApp
                </a>
                <a
                  href={telHref()}
                  className="inline-flex items-center gap-2 rounded-lg border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 hover:border-forest-500"
                >
                  <Phone className="h-4 w-4" /> Call the farm
                </a>
              </div>
            </div>
            <EnquiryForm />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-forest-100 bg-forest-900 py-12 text-cream-100">
        <Backdrop3D variant="forest" />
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
              className="inline-flex items-center gap-2 rounded-lg bg-harvest-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-harvest-400"
            >
              <MapPin className="h-4 w-4" /> Get directions
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-cream-200/40 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-white/10"
            >
              Contact the farm
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  )
}
