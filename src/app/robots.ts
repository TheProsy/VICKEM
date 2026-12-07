import type { MetadataRoute } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vickemfarms.com"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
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
          "/login",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
