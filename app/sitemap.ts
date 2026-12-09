import type { MetadataRoute } from "next";
import { LECCIONES_GRATIS } from "../lib/aprende.ts";
import { ARTICULOS_BLOG } from "../lib/blog.ts";
import { HERRAMIENTAS_GRATIS } from "../lib/herramientas.ts";
import { AUTORIZACION } from "../lib/reglas.ts";
import { direccionBase } from "../lib/sitio.ts";

export const dynamic = "force-dynamic";

// Solo las páginas públicas. Que se indexen o no lo decide cada página (SITIO_URL).
const publicas = [
  "/",
  "/aprende",
  ...LECCIONES_GRATIS.map((l) => `/aprende/${l.slug}`),
  ...HERRAMIENTAS_GRATIS.map((h) => `/aprende/herramientas/${h.slug}`),
  ...ARTICULOS_BLOG.map((a) => `/aprende/blog/${a.slug}`),
  "/metodologia",
  "/planes",
  "/nosotros",
  "/contacto",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const rutas = AUTORIZACION.version.startsWith("borrador") ? publicas : [...publicas, "/privacidad"];
  return rutas.map((r) => ({ url: `${direccionBase()}${r}` }));
}
