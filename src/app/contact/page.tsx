import type { Metadata } from "next"
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react"
import { PublicShell } from "@/components/public/public-shell"
import { PageIntro } from "@/components/public/page-intro"
import { Backdrop3D } from "@/components/public/chicken-icons"
import { EnquiryForm } from "@/components/public/enquiry-form"
import { photoBySlug } from "@/lib/farm-media"
import { mapsHref, site, telHref, whatsappHref } from "@/lib/site"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact VICKEM Farms Ltd in Elaite, Ajaokuta LGA, Kogi State by phone, WhatsApp or email, or send an enquiry about eggs and live poultry. Farm visits by arrangement.",
}

const introPhoto = photoBySlug("hens-feeding")

export default function ContactPage() {
  return (
    <PublicShell>
      <PageIntro
        eyebrow="Contact"
        title="Talk to the farm directly."
        description="Call, message or send an enquiry. A member of the farm team will confirm availability, price and the next step with you. VICKEM Farms Ltd is a registered limited liability company (RC 1445968)."
        image={introPhoto.src}
        imageAlt={introPhoto.alt}
      />

      <section className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={telHref()}
            className="card-3d group rounded-2xl border border-forest-100 bg-white p-5 transition-colors hover:border-forest-300"
          >
            <Phone className="h-5 w-5 text-forest-600" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
              Call
            </p>
            <p className="mt-1 font-semibold text-forest-900 group-hover:underline">
              {site.phone}
            </p>
            <p className="mt-1 text-xs text-stone-500">During farm hours</p>
          </a>
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="card-3d group rounded-2xl border border-forest-100 bg-white p-5 transition-colors hover:border-forest-300"
          >
            <MessageCircle className="h-5 w-5 text-forest-600" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
              WhatsApp
            </p>
            <p className="mt-1 font-semibold text-forest-900 group-hover:underline">
              {site.whatsappDisplay}
            </p>
            <p className="mt-1 text-xs text-stone-500">Calls & chats on WhatsApp</p>
          </a>
          <a
            href={`mailto:${site.email}`}
            className="card-3d group rounded-2xl border border-forest-100 bg-white p-5 transition-colors hover:border-forest-300"
          >
            <Mail className="h-5 w-5 text-forest-600" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
              Email
            </p>
            <p className="mt-1 break-all font-semibold text-forest-900 group-hover:underline">
              {site.email}
            </p>
            <p className="mt-1 text-xs text-stone-500">For written enquiries</p>
          </a>
          <a
            href={mapsHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="card-3d group rounded-2xl border border-forest-100 bg-white p-5 transition-colors hover:border-forest-300"
          >
            <MapPin className="h-5 w-5 text-forest-600" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
              Visit
            </p>
            <p className="mt-1 font-semibold text-forest-900 group-hover:underline">
              {site.address.street}, {site.address.city}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {site.address.state} · By arrangement
            </p>
          </a>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-forest-100 bg-mint-50 p-4 text-sm text-forest-900">
          <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            {site.visitNote} Opening times can change on public holidays — please
            confirm before you travel.
          </p>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-forest-100 bg-white py-14 lg:py-16">
        <Backdrop3D variant="cream" />
        <div className="relative z-10 mx-auto max-w-3xl px-5 lg:px-8">
          <EnquiryForm
            heading="Send an enquiry"
            intro="Share what you need and how you would like to receive it. We will confirm availability, price and timing."
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        <div className="rounded-2xl border border-forest-100 bg-cream-50 p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-forest-900">
            Before you visit
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
            Poultry houses have biosecurity rules. Please call ahead, follow the
            directions staff give you on arrival and avoid visiting other poultry
            farms on the same day where possible. This helps protect the birds.
          </p>
        </div>
      </section>
    </PublicShell>
  )
}
