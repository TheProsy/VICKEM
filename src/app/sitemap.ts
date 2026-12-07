import type { MetadataRoute } from "next"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vickemfarms.com"

const routes: Array<{ path: string; priority: number }> = [
  { path: "", priority: 1 },
  { path: "/products", priority: 0.9 },
  { path: "/contact", priority: 0.9 },
  { path: "/our-farm", priority: 0.8 },
  { path: "/about", priority: 0.7 },
  { path: "/gallery", priority: 0.6 },
  { path: "/faq", priority: 0.6 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.path === "" ? "weekly" : "monthly",
    priority: route.priority,
  }))
}
