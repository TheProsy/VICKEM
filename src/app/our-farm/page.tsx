import type { Metadata } from "next"
import Image from "next/image"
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
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "Our Farm",
  description:
    "A look at VICKEM Farms Ltd's poultry operation at Elaite, Ajaokuta LGA, Kogi State: layers, broilers and noilers, daily egg collection and careful record keeping.",
}

export default function OurFarmPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="Our farm"
        title="A small farm run with real routines."
        description="VICKEM Farms Ltd, a registered limited liability company (RC 1445968), operates poultry houses on Golden Quarry Road, Elaite, Ajaokuta LGA. Our work is organised around daily care, egg collection and clear records."
      />

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-14 lg:grid-cols-3 lg:px-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:col-span-2">
          <Image
            src="/images/house.jpg"
            alt="Hens inside one of the poultry houses"
            fill
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="object-cover"
            priority
          />
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <Image
            src="/images/feeding-grain.jpg"
            alt="Chickens feeding on grain"
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="border-y border-forest-100 bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 md:grid-cols-3 lg:px-8">
          <div className="card-3d rounded-2xl border border-forest-100 bg-cream-50 p-6">
            <CalendarCheck className="h-6 w-6 text-forest-600" />
            <h2 className="mt-3 font-display text-lg font-bold text-forest-900">
              Daily rhythm
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Feeding, egg collection, health checks and clean water are part of
              every day, with significant observations recorded rather than left
              to memory.
            </p>
          </div>
          <div className="card-3d rounded-2xl border border-forest-100 bg-cream-50 p-6">
            <ShieldCheck className="h-6 w-6 text-forest-600" />
            <h2 className="mt-3 font-display text-lg font-bold text-forest-900">
              Batch by batch
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Birds are managed in batches by poultry house, so mortality, sales
              and health records stay connected to the right flock.
            </p>
          </div>
          <div className="card-3d rounded-2xl border border-forest-100 bg-cream-50 p-6">
            <MapPin className="h-6 w-6 text-forest-600" />
            <h2 className="mt-3 font-display text-lg font-bold text-forest-900">
              Visit by arrangement
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {site.address.street}, {site.address.city}, {site.address.state}.
              {" "}
              {site.visitNote}
            </p>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-14">
        <Backdrop3D variant="cream" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-forest-900 sm:text-3xl">
            What we raise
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
              <div key={name} className="card-3d flex items-start gap-3 rounded-xl border border-forest-100 bg-white p-4">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mint-50 text-forest-800">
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
              className="rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-forest-800"
            >
              View products
            </Link>
            <Link
              href="/gallery"
              className="rounded-lg border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 hover:border-forest-500"
            >
              Photo gallery
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-forest-100">
          <Image
            src="/images/hen-close.jpg"
            alt="Close-up of a chicken on the farm"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-14 lg:px-8">
        <p className="rounded-xl border border-dashed border-forest-200 bg-mint-50 px-4 py-3 text-xs text-forest-800">
          Photography on this site is illustrative while the approved VICKEM Farms Ltd photo
          library is prepared. Ask the farm for current images of a batch before
          buying live birds.
        </p>
      </section>
    </PublicShell>
  )
}
