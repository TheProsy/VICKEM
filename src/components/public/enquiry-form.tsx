"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckCircle2, MessageCircle } from "lucide-react"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { site, whatsappHref } from "@/lib/site"

const UNITS: Record<string, string> = {
  "Fresh Eggs": "crates",
  "Live Birds": "birds",
  "Poultry Feed": "bags",
  Other: "units",
}

function emptyForm() {
  return {
    name: "",
    phone: "",
    email: "",
    product: "Fresh Eggs",
    quantity: "1",
    unit: "crates",
    preference: "either",
    message: "",
    consent: false,
    website: "", // honeypot anti-spam field
    turnstileToken: "",
  }
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

export function EnquiryForm({
  compact = false,
  heading = "Send an enquiry",
  intro = "Tell us what you need and the farm team will confirm availability, price and collection or delivery.",
}: {
  compact?: boolean
  heading?: string
  intro?: string
}) {
  const { actions } = useFarm()
  const { toast } = useToast()
  const [form, setForm] = useState(emptyForm())
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [lastSentAt, setLastSentAt] = useState(0)
  const turnstileRef = useRef<HTMLDivElement>(null)
  const turnstileWidgetId = useRef<number | null>(null)

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileRef.current) return
    if ((window as any).turnstile) {
      turnstileWidgetId.current = (window as any).turnstile.render(
        turnstileRef.current,
        { sitekey: TURNSTILE_SITE_KEY }
      )
    } else {
      const script = document.createElement("script")
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      script.async = true
      script.defer = true
      script.onload = () => {
        turnstileWidgetId.current = (window as any).turnstile.render(
          turnstileRef.current,
          { sitekey: TURNSTILE_SITE_KEY }
        )
      }
      document.head.appendChild(script)
    }
    return () => {
      if (turnstileWidgetId.current !== null && (window as any).turnstile) {
        ;(window as any).turnstile.remove(turnstileWidgetId.current)
        turnstileWidgetId.current = null
      }
    }
  }, [])

  const resetTurnstile = () => {
    if (turnstileWidgetId.current !== null && (window as any).turnstile) {
      ;(window as any).turnstile.reset(turnstileWidgetId.current)
    }
    setForm({ ...form, turnstileToken: "" })
  }

  const submit = async () => {
    if (submitting) return
    if (form.website.trim()) {
      setSent(true)
      return
    }
    if (Date.now() - lastSentAt < 10_000) {
      toast({
        title: "Please wait a moment",
        description: "Your previous enquiry was just received.",
      })
      return
    }
    setSubmitting(true)
    try {
      if (!form.name.trim()) throw new Error("Please enter your name.")
      if (!form.phone.trim()) throw new Error("Please enter a phone number.")
      if (!form.consent)
        throw new Error("Please agree to be contacted about your enquiry.")

      if (TURNSTILE_SITE_KEY && !form.turnstileToken) {
        throw new Error("Please complete the verification step.")
      }

      if (typeof navigator === "undefined" || navigator.onLine) {
        const res = await fetch("/api/enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            phone: form.phone,
            email: form.email,
            product: form.product,
            quantity: Number(form.quantity) || 1,
            unit: form.unit,
            preference: form.preference,
            message: form.message,
            website: form.website,
            turnstileToken: form.turnstileToken,
          }),
        })
        if (res.status === 429 || res.status === 400 || res.status === 403) {
          const payload = (await res.json().catch(() => ({}))) as { error?: string }
          throw new Error(payload.error || "Please check your enquiry details.")
        }
      }

      actions.addEnquiry(
        {
          name: form.name,
          phone: form.phone,
          email: form.email,
          product: form.product,
          quantity: Number(form.quantity) || 1,
          unit: form.unit,
          preference: form.preference as "delivery" | "pickup" | "either",
          message: form.message,
        },
        { skipRemote: true }
      )
      setLastSentAt(Date.now())
      setSent(true)
      setForm(emptyForm())
      resetTurnstile()
      toast({
        title: "Enquiry received",
        description: "The farm team will contact you to confirm availability.",
      })
    } catch (error) {
      toast({
        title: "Could not send enquiry",
        description: error instanceof Error ? error.message : "Check your details.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-forest-100 bg-white p-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-forest-600" aria-hidden="true" />
        <h2 className="font-display text-xl font-bold text-forest-900">
          Enquiry received
        </h2>
        <p className="max-w-sm text-sm text-stone-500">
          Thank you — we have your request. The farm team will contact you to confirm
          availability and price. This is not yet a confirmed order.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-2 rounded-lg border border-forest-200 px-4 py-2 text-sm font-medium text-forest-900 hover:bg-mint-50"
        >
          Send another enquiry
        </button>
      </div>
    )
  }

  return (
    <div
      className={
        compact
          ? "rounded-2xl border border-forest-100 bg-white p-5"
          : "rounded-2xl border border-forest-100 bg-white p-6 sm:p-8"
      }
    >
      <h2 className="font-display text-xl font-bold text-forest-900">{heading}</h2>
      <p className="mt-1 text-sm text-stone-500">{intro}</p>

      <div className="mt-5 grid gap-4">
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(event) => setForm({ ...form, website: event.target.value })}
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-charcoal-700">
            Your name <span className="text-danger-500">*</span>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              autoComplete="name"
              maxLength={120}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2.5 text-base outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200 sm:text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-charcoal-700">
            Phone <span className="text-danger-500">*</span>
            <input
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              autoComplete="tel"
              inputMode="tel"
              maxLength={32}
              placeholder="0706 747 7972"
              className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2.5 text-base outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200 sm:text-sm"
            />
          </label>
        </div>
        <label className="block text-sm font-medium text-charcoal-700">
          Email <span className="text-stone-400">(optional)</span>
          <input
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            autoComplete="email"
            type="email"
            maxLength={160}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 px-3 py-2.5 text-base outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200 sm:text-sm"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-charcoal-700">
            Product interest
            <select
              value={form.product}
              onChange={(event) =>
                setForm({
                  ...form,
                  product: event.target.value,
                  unit: UNITS[event.target.value] ?? "units",
                })
              }
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm"
            >
              {site.products.map((product) => (
                <option key={product.id} value={product.name}>
                  {product.name}
                </option>
              ))}
              <option value="Other">Other / not sure</option>
            </select>
          </label>
          <div className="text-sm font-medium text-charcoal-700">
            Quantity
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(event) => setForm({ ...form, quantity: event.target.value })}
                className="w-20 rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
                aria-label="Quantity"
              />
              <input
                value={form.unit}
                onChange={(event) => setForm({ ...form, unit: event.target.value })}
                className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
                aria-label="Unit"
              />
            </div>
          </div>
        </div>

        <label className="block text-sm font-medium text-charcoal-700">
          Delivery or pickup
          <select
            value={form.preference}
            onChange={(event) => setForm({ ...form, preference: event.target.value })}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="either">Either — advise me</option>
            <option value="delivery">Delivery</option>
            <option value="pickup">Farm pickup</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-charcoal-700">
          Message
          <textarea
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
            rows={compact ? 2 : 3}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
            placeholder="When do you need it? Anything else we should know?"
          />
        </label>

        <label className="flex items-start gap-2 text-xs text-stone-600">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(event) => setForm({ ...form, consent: event.target.checked })}
            className="mt-0.5"
          />
          <span>
            I agree to be contacted about this enquiry. See the{" "}
            <Link href="/privacy" className="underline hover:text-forest-800">
              privacy policy
            </Link>
            . Sending this form does not reserve stock.
          </span>
        </label>

        {TURNSTILE_SITE_KEY && (
          <div className="mt-3">
            <label className="block text-xs font-medium text-charcoal-700 mb-1">
              Verification
            </label>
            <div ref={turnstileRef} className="mb-2" />
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={submitting}
            onClick={submit}
            className="rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-forest-800 disabled:opacity-50"
          >
            {submitting ? "Sending…" : "Send enquiry"}
          </button>
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-forest-200 px-5 py-2.5 text-sm font-medium text-forest-900 hover:bg-mint-50"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp instead
          </a>
        </div>
      </div>
    </div>
  )
}
