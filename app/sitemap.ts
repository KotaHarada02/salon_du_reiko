import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/salon"

export const dynamic = "force-static"

// 準備中の /staff と /blog は載せない
const PAGES = ["", "/menu", "/recommend", "/about", "/reviews", "/gallery", "/info", "/access", "/faq", "/contact", "/privacy"]

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE_URL}${path || "/"}` }))
}
