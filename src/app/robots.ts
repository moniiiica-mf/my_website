import type { MetadataRoute } from "next";

/** While the site is unlisted (no SITE_PUBLIC=1), ask every crawler to stay out. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_PUBLIC === "1") {
    return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] } };
  }
  return { rules: { userAgent: "*", disallow: "/" } };
}
