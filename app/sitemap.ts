import type { MetadataRoute } from "next";
import { LECCIONES_GRATIS } from "../lib/aprende.ts";
import { AREAS_VISIBLES, GRADOS } from "../lib/explorar/areas.ts";
import { ARTICULOS_BLOG } from "../lib/blog.ts";
import { HERRAMIENTAS_GRATIS } from "../lib/herramientas.ts";
import { AUTORIZACION } from "../lib/reglas.ts";
import { direccionBase } from "../lib/sitio.ts";

export const dynamic = "force-dynamic";

// Solo las páginas públicas. Que se indexen o no lo decide cada página (SITIO_URL).
const publicas = [
  "/",
  "/explorar",
  ...GRADOS.map((g) => `/explorar/refuerzo/${g.slug}`),
  ...AREAS_VISIBLES.map((a) => `/explorar/${a.slug}`),
  ...LECCIONES_GRATIS.map((l) => `/explorar/lecciones/${l.slug}`),
  ...HERRAMIENTAS_GRATIS.map((h) => `/explorar/herramientas/${h.slug}`),
  ...ARTICULOS_BLOG.map((a) => `/explorar/blog/${a.slug}`),
  "/metodologia",
  "/planes",
  "/nosotros",
  "/contacto",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const rutas = AUTORIZACION.version.startsWith("borrador") ? publicas : [...publicas, "/privacidad"];
  return rutas.map((r) => ({ url: `${direccionBase()}${r}` }));
}
