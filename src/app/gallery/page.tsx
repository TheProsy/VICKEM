import type { Metadata } from "next"
import Link from "next/link"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { GalleryGrid } from "@/components/public/gallery-grid"

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos of poultry, eggs and daily farm activity. Sample imagery is illustrative until the approved VICKEM Farms Ltd photo library is published.",
}

export default function GalleryPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="Gallery"
        title="Farm life, up close."
        description="A visual reference for our poultry, eggs and daily routines. Use the filters to browse by theme and open any photo for a larger view."
      />

      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8">
        <GalleryGrid />
        <p className="mt-6 rounded-xl border border-dashed border-forest-200 bg-mint-50 px-4 py-3 text-xs text-forest-800">
          Sample photography is illustrative and pending the approved VICKEM Farms Ltd photo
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
