import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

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
  "/api/",
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const response = NextResponse.next()

  const isPrivate = PRIVATE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  if (isPrivate) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0, must-revalidate")
    response.headers.set("Pragma", "no-cache")
    response.headers.set("X-Robots-Tag", "noindex, nofollow")
  }

  response.headers.set("X-DNS-Prefetch-Control", "off")
  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|images/|brand/).*)"],
}
