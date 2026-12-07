import type { Metadata } from "next"
import Link from "next/link"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "The terms that apply when you use the VICKEM Farms Ltd website and when you enquire about or buy eggs and live poultry.",
}

export default function TermsPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="Legal"
        title="Terms of use."
        description="The basics of using this website and buying from VICKEM Farms Ltd. These terms are written to be read, not to hide anything."
      />

      <div className="mx-auto max-w-3xl px-5 py-12 text-sm leading-relaxed text-charcoal-700 lg:px-8">
        <p className="rounded-xl border border-forest-100 bg-mint-50 px-4 py-3 text-xs text-forest-800">
          Draft for publication — VICKEM Farms Ltd should review and confirm these terms with
          its advisers before publishing.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          About this website
        </h2>
        <p className="mt-2">
          This website provides information about VICKEM Farms Ltd, its products and how to
          contact the farm. It is operated from {site.address.street},{" "}
          {site.address.city}, {site.address.state}, {site.address.country}.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Enquiries are not orders
        </h2>
        <p className="mt-2">
          Submitting an enquiry or using any form on this site does not create a
          contract and does not reserve stock. An order is only confirmed when farm
          staff confirm availability, price, quantity, packaging and collection or
          delivery with you, and those terms are agreed.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Prices and availability
        </h2>
        <p className="mt-2">
          Any prices shown on this site are indicative and may change without
          notice. Product availability varies with production. The price and
          availability confirmed by farm staff at the time of your order take
          precedence over anything published here.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Live birds and food safety
        </h2>
        <p className="mt-2">
          Live poultry must be handled, transported and processed in line with
          applicable food safety and animal welfare requirements. VICKEM Farms Ltd can advise
          on collection and handling basics, but buyers are responsible for the
          onward handling, transport and processing of live birds they purchase.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Payments
        </h2>
        <p className="mt-2">
          We accept the payment methods confirmed by farm staff at the time of your
          order. A bank transfer is only treated as received once farm staff have
          confirmed it. Payment and balance terms for a specific order are agreed
          directly with you.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Website availability
        </h2>
        <p className="mt-2">
          We try to keep this site accurate and available, but we do not guarantee
          that it will always be online or error-free. We may update, suspend or
          withdraw any part of the site, including product information, at any time.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Liability
        </h2>
        <p className="mt-2">
          Nothing in these terms excludes liability that cannot lawfully be
          excluded. Otherwise, VICKEM Farms Ltd is not liable for indirect or consequential
          loss arising from use of this website. Your statutory rights as a
          consumer are not affected.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Governing law
        </h2>
        <p className="mt-2">
          These terms are governed by the laws of the Federal Republic of Nigeria,
          and the courts of Nigeria have jurisdiction over any dispute connected
          with them.
        </p>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-forest-100 pt-6">
          <Link
            href="/privacy"
            className="rounded-lg border border-forest-300 bg-white px-4 py-2 text-sm font-semibold text-forest-900 hover:border-forest-500"
          >
            Privacy notice
          </Link>
          <Link
            href="/contact"
            className="rounded-lg bg-forest-900 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-800"
          >
            Contact the farm
          </Link>
        </div>
      </div>
    </PublicShell>
  )
}
