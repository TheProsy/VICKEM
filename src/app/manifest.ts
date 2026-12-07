import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VICKEM Farms Ltd — Farm Manager",
    short_name: "VICKEM Farms",
    description:
      "VICKEM Farms Ltd public website and private farm manager for flocks, eggs, feed, inventory, sales and reports.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F1E7",
    theme_color: "#173D2B",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  }
}
