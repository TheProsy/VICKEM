import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"
import { MobileCtaBar } from "./mobile-cta-bar"

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream-50 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
      <SiteHeader />
      <main className="animate-fade-up flex-1">{children}</main>
      <SiteFooter />
      <MobileCtaBar />
    </div>
  )
}
