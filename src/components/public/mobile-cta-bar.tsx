"use client"

import Link from "next/link"
import { MessageCircle, Phone, ShoppingBag } from "lucide-react"
import { telHref, whatsappHref } from "@/lib/site"

/**
 * Sticky thumb-zone action bar shown only on mobile & tablet viewports across public pages.
 */
export function MobileCtaBar() {
  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-forest-200 bg-cream-50/95 px-3 pt-2 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-cream-50/85 lg:hidden print:hidden">
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2 text-xs font-semibold">
        <a
          href={telHref()}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-forest-200 bg-white text-forest-900 hover:bg-mint-50"
        >
          <Phone className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
          Call
        </a>
        <a
          href={whatsappHref()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-forest-800 text-cream-50 hover:bg-forest-700"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          WhatsApp
        </a>
        <Link
          href="/contact"
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-harvest-500 text-forest-950 hover:bg-harvest-400"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          Enquire
        </Link>
      </div>
    </div>
  )
}
