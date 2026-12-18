import type { Metadata } from "next"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { Backdrop3D } from "@/components/public/chicken-icons"
import { photoBySlug } from "@/lib/farm-media"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about buying eggs and live poultry from VICKEM Farms Ltd, ordering, pricing, delivery and visiting the farm.",
}

const introPhoto = photoBySlug("hen-portrait")

export default function FaqPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="FAQ"
        title="Questions customers ask."
        description="Short, honest answers. If something is not covered here, send an enquiry or call the farm."
        image={introPhoto.src}
        imageAlt={introPhoto.alt}
      />

      <section className="relative overflow-hidden py-12 lg:py-16">
        <Backdrop3D variant="cream" />
        <div className="relative z-10 mx-auto max-w-3xl px-5 lg:px-8">
        <div className="card-3d divide-y divide-forest-100 rounded-2xl border border-forest-100 bg-white">
          {site.faqs.map((faq) => (
            <details key={faq.question} className="group px-5 py-4 sm:px-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest-900 marker:content-none [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2 pr-8 text-sm leading-relaxed text-stone-600">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="relative mt-10 overflow-hidden rounded-2xl bg-forest-900 px-6 py-8 text-cream-100 sm:px-8">
          <Backdrop3D variant="cta" />
          <div className="relative z-10">
            <h2 className="font-display text-xl font-bold">Still have a question?</h2>
            <p className="mt-2 text-sm text-cream-200/80">
              Ask us directly and we will give you the clearest answer we can.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="rounded-lg bg-harvest-500 px-4 py-2 text-sm font-semibold text-forest-950 hover:bg-harvest-400"
              >
                Contact the farm
              </Link>
              <Link
                href="/products"
                className="rounded-lg border border-cream-200/40 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-white/10"
              >
                View products
              </Link>
            </div>
          </div>
        </div>
        </div>
      </section>
    </PublicShell>
  )
}
