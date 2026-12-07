import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"
import { MobileCtaBar } from "./mobile-cta-bar"

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream-50 pb-16 lg:pb-0">
      <SiteHeader />
      <main className="animate-fade-up flex-1">{children}</main>
      <SiteFooter />
      <MobileCtaBar />
    </div>
  )
}
