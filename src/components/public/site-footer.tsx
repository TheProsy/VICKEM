import Link from "next/link"
import { MapPin, MessageCircle, Phone } from "lucide-react"
import { Logo } from "./logo"
import { Photo } from "./photo"
import { Backdrop3D } from "./chicken-icons"
import { photoBySlug } from "@/lib/farm-media"
import { mapsHref, site, telHref, whatsappHref } from "@/lib/site"

const stripPhotos = [
  "eggs-trays-close",
  "layer-house-rows",
  "hen-portrait",
  "hens-feeding",
  "white-birds-close",
  "eggs-trays-stacked",
].map((slug) => photoBySlug(slug))

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-forest-900 text-cream-100">
      <Backdrop3D variant="forest" />
      <div className="bg-grain pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden="true" />

      <div className="relative z-10">
        <Link
          href="/gallery"
          aria-label="Open the farm photo and video gallery"
          className="group grid grid-cols-3 border-b border-forest-950/50 sm:grid-cols-6"
        >
          {stripPhotos.map((photo) => (
            <span
              key={photo.slug}
              className="relative aspect-square overflow-hidden bg-forest-950/40"
            >
              <Photo
                src={photo.src}
                alt=""
                sizes="(min-width: 640px) 16vw, 33vw"
                className="opacity-80 transition duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.03]"
              />
              <span
                className="pointer-events-none absolute inset-0 bg-forest-950/20 transition group-hover:bg-transparent"
                aria-hidden="true"
              />
            </span>
          ))}
        </Link>

        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="lg:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-200/80">
              Fresh eggs and quality poultry from our farm at Elaite, Ajaokuta LGA, Kogi State.
            </p>
            <p className="mt-2 text-xs text-cream-200/70">
              {site.legalName} · {site.legalStatus} · {site.rcNumber}
            </p>
            <Link
              href="/login"
              className="mt-4 inline-block text-xs font-medium text-harvest-300 hover:text-harvest-200"
            >
              Staff sign in
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-harvest-300">
              Explore
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-cream-200/90 hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/faq" className="text-cream-200/90 hover:text-white">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-harvest-300">
              Visit the farm
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-cream-200/90">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-harvest-300" aria-hidden="true" />
                <a href={mapsHref()} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {site.address.street}, {site.address.city}, {site.address.state}, Nigeria
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-harvest-300" aria-hidden="true" />
                <a href={telHref()} className="hover:text-white">
                  {site.phone} (calls)
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-harvest-300" aria-hidden="true" />
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  WhatsApp · {site.whatsappDisplay}
                </a>
              </li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-cream-200/60">{site.visitNote}</p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-harvest-300">
              Important
            </h2>
            <p className="mt-4 text-xs leading-relaxed text-cream-200/70">
              Website submissions are enquiries, not confirmed orders. Availability, price
              and collection or delivery are confirmed by farm staff.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/privacy" className="text-cream-200/90 hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-cream-200/90 hover:text-white">
                  Enquiry Notice
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-forest-800/80 px-5 py-6 text-center text-xs text-cream-200/60">
          © {new Date().getFullYear()} {site.legalName} ({site.rcNumber}) · {site.legalStatus}
          <br />
          {site.address.street}, {site.address.city}, {site.address.state}, Nigeria ·{" "}
          {site.email}
        </div>
      </div>
    </footer>
  )
}
