import type { ReactNode } from "react"
import { FarmProvider } from "@/lib/store"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

export default function FarmLayout({ children }: { children: ReactNode }) {
  return (
    <FarmProvider>
      {supabaseUrl ? (
        <>
          <link rel="preconnect" href={supabaseUrl} crossOrigin="anonymous" />
          <link rel="dns-prefetch" href={supabaseUrl} />
        </>
      ) : null}
      {children}
    </FarmProvider>
  )
}
