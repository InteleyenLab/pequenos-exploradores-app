import type { MetadataRoute } from "next";
import { AUTORIZACION } from "../lib/reglas.ts";
import { direccionBase } from "../lib/sitio.ts";

export const dynamic = "force-dynamic";

// Solo las páginas públicas. Que se indexen o no lo decide cada página (SITIO_URL).
const publicas = ["/", "/metodologia", "/planes", "/nosotros", "/contacto"];

export default function sitemap(): MetadataRoute.Sitemap {
  const rutas = AUTORIZACION.version.startsWith("borrador") ? publicas : [...publicas, "/privacidad"];
  return rutas.map((r) => ({ url: `${direccionBase()}${r}` }));
}
