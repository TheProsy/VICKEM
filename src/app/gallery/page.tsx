import type { Metadata } from "next"
import Link from "next/link"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { GalleryGrid } from "@/components/public/gallery-grid"
import { listGalleryMedia } from "@/lib/cloudinary-server"

export const revalidate = 300

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos and short videos of poultry, eggs and daily farm activity at VICKEM Farms Ltd in Ajaokuta LGA, Kogi State.",
}

export default async function GalleryPage() {
  const managed = await listGalleryMedia()

  return (
    <PublicShell>
      <PageIntro
        eyebrow="Gallery"
        title="Farm life, up close."
        description="Photos and short videos of our poultry, eggs and daily routines. Use the filters to browse by theme and open any item for a larger view."
      />

      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8">
        <GalleryGrid managed={managed} />
        <p className="mt-6 rounded-xl border border-dashed border-forest-200 bg-mint-50 px-4 py-3 text-xs text-forest-800">
          Farm photos and videos are published by the VICKEM Farms Ltd team. Sample
          photography is illustrative and pending the approved VICKEM Farms Ltd photo
          library. We do not use stock images to imply a certification, staff member
          or facility that has not been verified.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-forest-800"
          >
            Enquire about products
          </Link>
          <Link
            href="/our-farm"
            className="rounded-lg border border-forest-300 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 hover:border-forest-500"
          >
            Learn about the farm
          </Link>
        </div>
      </section>
    </PublicShell>
  )
}
