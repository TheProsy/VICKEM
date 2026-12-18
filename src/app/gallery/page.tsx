import type { Metadata } from "next"
import Link from "next/link"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { GalleryGrid } from "@/components/public/gallery-grid"
import { photoBySlug } from "@/lib/farm-media"
import { listGalleryMedia } from "@/lib/cloudinary-server"

export const revalidate = 300

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos and short videos of poultry, eggs and daily farm activity at VICKEM Farms Ltd in Ajaokuta LGA, Kogi State.",
}

const introPhoto = photoBySlug("white-birds-row")

export default async function GalleryPage() {
  const managed = await listGalleryMedia()

  return (
    <PublicShell>
      <PageIntro
        eyebrow="Gallery"
        title="Farm life, up close."
        description="Photos and short muted videos of our poultry, eggs and daily routines — all captured on the farm at Elaite. Filter by theme, then tap any item for a closer look."
        image={introPhoto.src}
        imageAlt={introPhoto.alt}
      />

      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-12 lg:px-8">
        <GalleryGrid managed={managed} />
        <div className="mt-6 flex flex-col gap-4 rounded-[1.75rem] border border-forest-100 bg-mint-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="max-w-2xl text-xs leading-relaxed text-forest-900 sm:text-sm">
            Every photo and clip in this gallery was captured by the VICKEM Farms Ltd team
            at our farm in Elaite, Ajaokuta LGA. Videos play silently. We do not use stock
            images to imply a certification, staff member or facility that has not been
            verified.
          </p>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800"
            >
              Enquire about products
            </Link>
            <Link
              href="/our-farm"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:border-forest-500"
            >
              Learn about the farm
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  )
}
