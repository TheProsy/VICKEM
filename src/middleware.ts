import { NextResponse, type NextRequest } from "next/server"
import { createServerClient, type CookieOptions } from "@supabase/ssr"

const PRIVATE_PREFIXES = [
  "/dashboard",
  "/today",
  "/flocks",
  "/eggs",
  "/feed",
  "/health",
  "/mortality",
  "/inventory",
  "/sales",
  "/orders",
  "/expenses",
  "/customers",
  "/suppliers",
  "/employees",
  "/reports",
  "/activity",
  "/settings",
]

const PUBLIC_API_PREFIXES = ["/api/enquiry"]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isPrivate = PRIVATE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  const isPublicApi = PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix))

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey || supabaseUrl.includes("placeholder")) {
    const response = NextResponse.next()
    if (isPrivate) {
      response.headers.set("Cache-Control", "private, no-store, max-age=0, must-revalidate")
      response.headers.set("Pragma", "no-cache")
      response.headers.set("X-Robots-Tag", "noindex, nofollow")
    }
    response.headers.set("X-DNS-Prefetch-Control", "off")
    return response
  }

  const response = NextResponse.next()

  // Public pages and APIs need no session lookup; serve them immediately.
  if (!isPrivate && !isPublicApi) {
    response.headers.set("X-DNS-Prefetch-Control", "off")
    return response
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => {
        cookies.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  const { data: { session } } = await supabase.auth.getSession()

  if (isPrivate) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0, must-revalidate")
    response.headers.set("Pragma", "no-cache")
    response.headers.set("X-Robots-Tag", "noindex, nofollow")

    if (!session) {
      const redirectUrl = new URL("/login", request.url)
      redirectUrl.searchParams.set("next", pathname)
      return NextResponse.redirect(redirectUrl)
    }

    response.headers.set("X-DNS-Prefetch-Control", "off")
    return response
  }

  response.headers.set("X-DNS-Prefetch-Control", "off")
  return response
}

export const config = {
  // Only the private workspace needs a session check. Public marketing pages,
  // PWA files and static assets skip middleware entirely for the fastest TTFB.
  matcher: [
    "/dashboard/:path*",
    "/today/:path*",
    "/flocks/:path*",
    "/eggs/:path*",
    "/feed/:path*",
    "/health/:path*",
    "/mortality/:path*",
    "/inventory/:path*",
    "/sales/:path*",
    "/orders/:path*",
    "/expenses/:path*",
    "/customers/:path*",
    "/suppliers/:path*",
    "/employees/:path*",
    "/reports/:path*",
    "/activity/:path*",
    "/settings/:path*",
  ],
}
