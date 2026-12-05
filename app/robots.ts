import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://qais.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/market", "/read/", "/poet/"],
        disallow: ["/admin", "/dashboard", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
