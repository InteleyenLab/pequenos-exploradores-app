import type { MetadataRoute } from "next";
import { SITIO } from "../lib/sitio.ts";

export const dynamic = "force-dynamic"; // lee SITIO_URL al responder

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/inicio", "/clave", "/estudiante/", "/diagnostico/", "/practica/"] },
    sitemap: SITIO ? `${SITIO}/sitemap.xml` : undefined,
  };
}
