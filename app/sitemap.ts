import type { MetadataRoute } from "next";
import { AUTORIZACION } from "../lib/reglas.ts";
import { SITIO } from "../lib/sitio.ts";

export const dynamic = "force-dynamic";

// Solo las páginas públicas, y solo con el dominio definitivo.
const publicas = ["/", "/metodologia", "/planes", "/nosotros", "/contacto"];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITIO) return [];
  const rutas = AUTORIZACION.version.startsWith("borrador") ? [...publicas] : [...publicas, "/privacidad"];
  return rutas.map((r) => ({ url: `${SITIO}${r}` }));
}
