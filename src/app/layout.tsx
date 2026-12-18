import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import { Manrope } from "next/font/google"
import "./globals.css"

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
})
import { Toaster } from "@/components/ui/toast"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://vickemfarms.com"
  ),
  title: {
    default: "VICKEM Farms Ltd — Fresh Eggs & Quality Poultry in Ajaokuta LGA",
    template: "%s | VICKEM Farms Ltd",
  },
  description: site.description,
  applicationName: site.legalName,
  keywords: [
    "VICKEM Farms Ltd",
    "VICKEM Farms",
    "poultry farm Ajaokuta",
    "poultry farm Kogi State",
    "fresh eggs Kogi",
    "live birds Nigeria",
    "layers broilers noilers",
    "farm manager",
  ],
  openGraph: {
    title: "VICKEM Farms Ltd — Fresh Eggs & Quality Poultry",
    description: site.description,
    siteName: site.legalName,
    locale: "en_NG",
    type: "website",
    images: [
      {
        url: "/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "Fresh brown eggs in trays from VICKEM Farms Ltd",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VICKEM Farms Ltd — Fresh Eggs & Quality Poultry",
    description: site.description,
    images: ["/images/og-cover.jpg"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#173D2B",
  width: "device-width",
  initialScale: 1,
}

const structuredData = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.legalName,
  legalName: site.legalName,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    addressCountry: "NG",
  },
  areaServed: "Elaite, Ajaokuta LGA, Kogi State, Nigeria",
  knowsAbout: ["Poultry farming", "Table eggs", "Layers", "Broilers", "Noilers"],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-background font-body text-foreground antialiased"
      >
        {children}
        <Toaster />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  )
}
