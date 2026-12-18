"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, MessageCircle, Phone, X } from "lucide-react"
import { Logo } from "./logo"
import { site, telHref, whatsappHref } from "@/lib/site"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  const links = (
    <nav aria-label="Main navigation" className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-1">
      {site.nav.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex min-h-[44px] items-center rounded-full px-3.5 py-2 text-sm font-semibold transition-colors lg:min-h-0",
              active
                ? "bg-mint-100 text-forest-900"
                : "text-charcoal-700 hover:bg-mint-50 hover:text-forest-900"
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-forest-100/80 bg-cream-50/90 shadow-[0_1px_0_0_rgba(23,61,43,0.04)] backdrop-blur-md supports-[backdrop-filter]:bg-cream-50/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 lg:px-8">
        <Logo />
        <div className="hidden lg:block">{links}</div>
        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={telHref()}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-charcoal-700 transition-colors hover:bg-mint-50"
          >
            <Phone className="h-4 w-4 text-forest-600" aria-hidden="true" />
            <span className="sr-only">Call VICKEM Farms Ltd on </span>
            {site.phone}
          </a>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center rounded-xl bg-forest-900 px-4 py-2.5 text-sm font-semibold text-cream-50 shadow-sm transition hover:bg-forest-800"
          >
            Enquire Now
          </Link>
        </div>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-forest-200 bg-white/70 text-forest-900 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 focus-visible:ring-offset-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="animate-rise-in border-t border-forest-100 bg-cream-50 px-5 pb-5 pt-3 shadow-xl lg:hidden"
        >
          {links}
          <div className="mt-3 grid gap-2 border-t border-forest-100 pt-4">
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-forest-900 px-4 py-3 text-center text-sm font-semibold text-cream-50"
            >
              Enquire Now
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-forest-200 bg-white px-4 py-3 text-sm font-medium text-forest-900"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
              </a>
              <a
                href={telHref()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-forest-200 bg-white px-4 py-3 text-sm font-medium text-forest-900"
              >
                <Phone className="h-4 w-4" aria-hidden="true" /> Call
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
