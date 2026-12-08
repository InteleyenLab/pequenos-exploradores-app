import type { MetadataRoute } from "next";
import { AUTORIZACION } from "../lib/reglas.ts";
import { SITIO } from "../lib/sitio.ts";

export const dynamic = "force-dynamic";

// Solo las páginas públicas, y solo con el dominio definitivo.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITIO) return [];
  const rutas = AUTORIZACION.version.startsWith("borrador") ? ["/"] : ["/", "/privacidad"];
  return rutas.map((r) => ({ url: `${SITIO}${r}` }));
}
