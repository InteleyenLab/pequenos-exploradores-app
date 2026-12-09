// Lo que la escuela cuenta de sí misma a buscadores y asistentes de IA: datos estructurados,
// llms.txt, versión en Markdown y el servidor MCP. Solo información que ya está en la web pública.
import { CLASES_MIN, PLANES, incluyeDe, pesos, precioDe, type Plan } from "./reglas.ts";
import { NUMERO_WHATSAPP } from "./whatsapp.ts";

export const NOMBRE = "Escuela Pequeños Exploradores";
export const RESUMEN =
  "Clases de refuerzo uno a uno de matemáticas, lengua y biología, virtuales o en casa, para primaria y bachillerato en Colombia.";
export const CORREO = "info.pexploradores@gmail.com";
export const FACEBOOK = "https://www.facebook.com/pexploradores";
// Perfiles de la escuela; solo los que existen
export const REDES: string[] = [FACEBOOK];

const PAGINAS = [
  ["/aprende", "Zona Exploradora", "Lecciones interactivas y herramientas gratuitas de matemáticas, sin registro ni datos."],
  ["/metodologia", "Metodología", "Cómo aprende cada estudiante y qué materias se enseñan."],
  ["/planes", "Planes y precios", "Qué incluye cada plan y cuánto cuesta al mes."],
  ["/nosotros", "Nosotros", "Quién enseña."],
  ["/contacto", "Contacto", "Cómo escribir a la escuela."],
  ["/privacidad", "Política de privacidad", "Qué datos se guardan y cómo pedir que se borren."],
] as const;

const planes = () =>
  (Object.keys(PLANES) as Plan[]).map((plan) => ({
    plan,
    desde: PLANES[plan].conDocente,
    precio: precioDe(plan),
    incluye: incluyeDe(plan, CLASES_MIN),
    claseAdicional: PLANES[plan].extra,
  }));

const textoPlanes = () =>
  planes()
    .map((p) => `- ${p.plan}: ${p.desde ? "desde " : ""}${pesos(p.precio)} COP al mes. Incluye ${p.incluye}.` +
      (p.claseAdicional ? ` Cada clase adicional: ${pesos(p.claseAdicional)} COP.` : ""))
    .join("\n");

const textoContacto = () => `- WhatsApp: +${NUMERO_WHATSAPP} (https://wa.me/${NUMERO_WHATSAPP})\n- Correo: ${CORREO}`;

export const markdownInicio = (base: string) => `# ${NOMBRE}

${RESUMEN}

## Planes
${textoPlanes()}

## Contacto
${textoContacto()}

## Páginas
${PAGINAS.map(([ruta, titulo, texto]) => `- [${titulo}](${base}${ruta}): ${texto}`).join("\n")}
`;

export const llmsTxt = (base: string) => `# ${NOMBRE}

> ${RESUMEN}

La práctica en la plataforma es de matemáticas, de 1° a 11°. La plataforma de estudiantes requiere cuenta, que entrega la escuela.

## Páginas
${PAGINAS.map(([ruta, titulo, texto]) => `- [${titulo}](${base}${ruta}): ${texto}`).join("\n")}

## Versión en texto
- [Inicio en Markdown](${base}/index.md): planes, precios y contacto.
`;

export function datosEstructurados(base: string) {
  const escuela = `${base}/#escuela`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "EducationalOrganization"],
        "@id": escuela,
        name: NOMBRE,
        url: `${base}/`,
        logo: `${base}/img/logo.png`,
        image: `${base}/img/compartir.jpg`,
        description: RESUMEN,
        email: CORREO,
        telephone: `+${NUMERO_WHATSAPP}`,
        address: { "@type": "PostalAddress", addressCountry: "CO" },
        areaServed: { "@type": "Country", name: "Colombia" },
        contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: `+${NUMERO_WHATSAPP}`, email: CORREO, availableLanguage: "es" },
        ...(REDES.length ? { sameAs: REDES } : {}),
      },
      { "@type": "WebSite", "@id": `${base}/#web`, url: `${base}/`, name: NOMBRE, inLanguage: "es-CO", publisher: { "@id": escuela } },
      ...planes().map((p) => ({
        "@type": "Service",
        name: `Plan ${p.plan}`,
        description: `Incluye ${p.incluye}.`,
        provider: { "@id": escuela },
        areaServed: "CO",
        offers: { "@type": "Offer", price: p.precio, priceCurrency: "COP", url: `${base}/planes` },
      })),
    ],
  };
}

// ---- Servidor MCP: solo lectura, sin cuentas ni datos de nadie ----

export const MCP = { nombre: "pequenos-exploradores", version: "1.0.0", protocolo: "2025-06-18" };

const HERRAMIENTAS = [
  { name: "informacion_escuela", description: "Qué enseña la escuela, cómo contactarla y sus páginas." },
  { name: "planes_y_precios", description: "Planes mensuales, qué incluye cada uno y precio en pesos colombianos." },
].map((h) => ({ ...h, inputSchema: { type: "object", properties: {} } }));

export const tarjetaMCP = (base: string) => ({
  name: MCP.nombre,
  version: MCP.version,
  description: RESUMEN,
  protocolVersion: MCP.protocolo,
  serverInfo: { name: MCP.nombre, title: NOMBRE, version: MCP.version },
  endpoint: `${base}/mcp`,
  transport: { type: "streamable-http", endpoint: `${base}/mcp` },
  capabilities: { tools: {} },
  authentication: { required: false },
});

type Mensaje = { jsonrpc?: string; id?: string | number | null; method?: string; params?: { name?: unknown } };

// Devuelve la respuesta JSON-RPC, o null cuando el mensaje es una notificación (no se contesta).
export function responderMCP(m: Mensaje, base: string) {
  const error = (code: number, message: string) => ({ jsonrpc: "2.0", id: m?.id ?? null, error: { code, message } });
  if (m?.jsonrpc !== "2.0" || typeof m.method !== "string") return error(-32600, "Solicitud no válida");
  if (m.id === undefined) return null;
  const ok = (result: object) => ({ jsonrpc: "2.0", id: m.id, result });
  switch (m.method) {
    case "initialize":
      return ok({ protocolVersion: MCP.protocolo, capabilities: { tools: {} }, serverInfo: { name: MCP.nombre, version: MCP.version } });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: HERRAMIENTAS });
    case "tools/call": {
      const texto =
        m.params?.name === "informacion_escuela" ? markdownInicio(base) :
        m.params?.name === "planes_y_precios" ? textoPlanes() : null;
      return texto ? ok({ content: [{ type: "text", text: texto }] }) : error(-32602, "Herramienta desconocida");
    }
    default:
      return error(-32601, "Método desconocido");
  }
}
