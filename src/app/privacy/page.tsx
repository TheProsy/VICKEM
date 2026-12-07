import type { Metadata } from "next"
import Link from "next/link"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { site, whatsappHref } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How VICKEM Farms Ltd handles the personal information you share when you enquire or buy from the farm.",
}

export default function PrivacyPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="Legal"
        title="Privacy notice."
        description="This notice explains what information VICKEM Farms Ltd collects through this website and how it is used. It is written in plain language on purpose."
      />

      <div className="mx-auto max-w-3xl px-5 py-12 text-sm leading-relaxed text-charcoal-700 lg:px-8">
        <p className="rounded-xl border border-forest-100 bg-mint-50 px-4 py-3 text-xs text-forest-800">
          Draft for publication — VICKEM Farms Ltd should review and confirm this notice
          with its advisers before publishing.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          What we collect
        </h2>
        <p className="mt-2">
          When you submit an enquiry we collect the details you provide: your name,
          phone number, optional email address, the product and quantity you are
          interested in, your collection or delivery preference, and any message
          you add.
        </p>
        <p className="mt-2">
          If you buy from us, staff may also keep the records needed to fulfil the
          sale, such as your contact details and payment records, in the farm&apos;s
          management system.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          How we use it
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>To respond to your enquiry and confirm availability, price and timing.</li>
          <li>To arrange collection, delivery and payment for an agreed order.</li>
          <li>To keep the farm&apos;s necessary sales and customer records.</li>
          <li>To contact you about your enquiry using the details you gave us.</li>
        </ul>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          What we do not do
        </h2>
        <p className="mt-2">
          We do not sell your personal information. This site does not set
          advertising cookies. Enquiries submitted here are stored for the farm team
          to review; they are not published anywhere.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Keeping your details
        </h2>
        <p className="mt-2">
          We keep enquiry and customer records only as long as needed for the
          purpose they were collected for, or as required by law or good accounting
          practice. You can ask us to correct or remove your details at any time.
        </p>

        <h2 className="mt-8 font-display text-xl font-bold text-forest-900">
          Contacting us about privacy
        </h2>
        <p className="mt-2">
          For any privacy question or request, contact the farm at {site.email} or by
          phone on {site.phone}, or message us on WhatsApp. We may need to confirm
          your identity before acting on a request.
        </p>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-forest-100 pt-6">
          <Link
            href="/terms"
            className="rounded-lg border border-forest-300 bg-white px-4 py-2 text-sm font-semibold text-forest-900 hover:border-forest-500"
          >
            Terms of use
          </Link>
          <a
            href={whatsappHref("Hello VICKEM Farms Ltd, I have a privacy question about the website.")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-forest-900 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-forest-800"
          >
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </PublicShell>
  )
}
