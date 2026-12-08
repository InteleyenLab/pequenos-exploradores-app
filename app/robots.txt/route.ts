// Se escribe a mano porque el formato de Next no admite la línea Content-Signal.
import { direccionBase } from "../../lib/sitio.ts";

export const dynamic = "force-dynamic";

export const GET = () =>
  new Response(
    [
      "User-agent: *",
      // Aparecer en búsquedas y respuestas de asistentes: sí. Entrenar modelos con la web: no.
      "Content-Signal: search=yes, ai-input=yes, ai-train=no",
      "Allow: /",
      ...["/api/", "/inicio", "/clave", "/estudiante/", "/diagnostico/", "/practica/", "/ruta/"].map((r) => `Disallow: ${r}`),
      "",
      `Sitemap: ${direccionBase()}/sitemap.xml`,
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
