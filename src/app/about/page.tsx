import type { Metadata } from "next"
import Link from "next/link"
import { ClipboardCheck, MapPin, MessageCircle, Phone } from "lucide-react"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { Backdrop3D } from "@/components/public/chicken-icons"
import { Photo } from "@/components/public/photo"
import { FarmVideo } from "@/components/public/farm-video"
import { photoBySlug, videoBySlug } from "@/lib/farm-media"
import { mapsHref, site, telHref, whatsappHref } from "@/lib/site"

export const metadata: Metadata = {
  title: "About the Farm",
  description:
    "VICKEM Farms Ltd is a registered limited liability company (RC 1445968) operating a poultry farm on Golden Quarry Road, Elaite, Ajaokuta LGA, Kogi State, supplying fresh eggs and live layers, broilers and noilers.",
}

const introPhoto = photoBySlug("hens-row")
const eggsPhoto = photoBySlug("eggs-trays-stacked")
const eggsClip = videoBySlug("eggs-trays-closeup")

export default function AboutPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="About VICKEM Farms Ltd"
        title="A working poultry farm with a simple promise."
        description="VICKEM Farms Ltd is a registered limited liability company (RC 1445968). We raise poultry and supply eggs from Elaite, Ajaokuta LGA, Kogi State. We keep honest records, confirm orders before they are agreed, and make it easy for customers to reach the people doing the work."
        image={introPhoto.src}
        imageAlt={introPhoto.alt}
      />

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-16">
        <div className="grid gap-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-forest-100 shadow-sm">
            <Photo
              src={eggsPhoto.src}
              alt={eggsPhoto.alt}
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority
            />
          </div>
          <FarmVideo
            src={eggsClip.src}
            poster={eggsClip.poster}
            posterSmall={eggsClip.posterSmall}
            alt={eggsClip.alt}
            badge="Silent clip"
            className="aspect-[16/9] rounded-[1.75rem] border border-forest-100 shadow-sm"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/10 to-transparent"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 pr-16">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-harvest-300">
                {eggsClip.group}
              </p>
              <p className="mt-1 text-sm font-medium text-cream-50">{eggsClip.caption}</p>
            </div>
          </FarmVideo>
        </div>
        <div>
          <h2 className="font-display text-2xl font-extrabold text-forest-900 sm:text-3xl">
            What we do
          </h2>
          <p className="mt-3 text-base leading-relaxed text-charcoal-700">
            VICKEM Farms Ltd — a registered limited liability company (RC 1445968) — keeps
            layers, broilers and noilers in poultry houses on Golden Quarry Road, Elaite.
            Eggs are collected, graded and packed for customers; live birds are sold by
            arrangement after their batch and size are confirmed.
          </p>
          <p className="mt-3 text-base leading-relaxed text-charcoal-700">
            We do not publish claims we cannot verify. If you need details about
            current stock, feeding, or how a bird was raised, ask us directly and we
            will tell you what we can confirm.
          </p>
          <ul className="mt-5 grid gap-2 text-sm text-charcoal-700 sm:grid-cols-2">
            <li className="rounded-lg bg-mint-50 px-3 py-2">Fresh table eggs</li>
            <li className="rounded-lg bg-mint-50 px-3 py-2">Live layers & broilers</li>
            <li className="rounded-lg bg-mint-50 px-3 py-2">Noilers by arrangement</li>
            <li className="rounded-lg bg-mint-50 px-3 py-2">Farm collection or agreed delivery</li>
          </ul>
        </div>
      </section>

      <section className="border-y border-forest-100 bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 lg:grid-cols-3 lg:px-8">
          <div className="card-3d rounded-2xl border border-forest-100 bg-cream-50 p-6">
            <ClipboardCheck className="h-6 w-6 text-forest-600" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-forest-900">
              How we work
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Daily collections, feed use, health observations and bird movements
              are written into the farm manager so the team works from the same
              record.
            </p>
          </div>
          <div className="card-3d rounded-2xl border border-forest-100 bg-cream-50 p-6">
            <MessageCircle className="h-6 w-6 text-forest-600" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-forest-900">
              How we sell
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              We confirm availability, price, packaging and collection or delivery
              with you before an order is agreed. A website enquiry is a request,
              not a reservation.
            </p>
          </div>
          <div className="card-3d rounded-2xl border border-forest-100 bg-cream-50 p-6">
            <MapPin className="h-6 w-6 text-forest-600" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-forest-900">
              Where to find us
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {site.address.street}, {site.address.city}, {site.address.state},
              Nigeria. Visits are by arrangement — please call ahead.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:py-16 lg:px-8">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-forest-900 px-6 py-10 text-cream-100 sm:px-10">
          <Backdrop3D variant="cta" />
          <div className="bg-grain pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Want to buy eggs or birds?
            </h2>
          <p className="mt-2 max-w-2xl text-sm text-cream-200/80">
            Call, message on WhatsApp, or send an enquiry. We will confirm what is
            available and agree the next step with you.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="rounded-lg bg-harvest-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-harvest-400"
            >
              Contact the farm
            </Link>
            <a
              href={telHref()}
              className="inline-flex items-center gap-2 rounded-lg border border-cream-200/40 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-white/10"
            >
              <Phone className="h-4 w-4" /> {site.phone}
            </a>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-cream-200/40 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>
          <a
            href={mapsHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-xs text-cream-200/70 hover:text-white"
          >
            Open directions to Golden Quarry Road, Elaite →
          </a>
          </div>
        </div>
      </section>
    </PublicShell>
  )
}
