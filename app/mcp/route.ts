// Servidor MCP de solo lectura: los asistentes preguntan por la escuela y sus planes.
import { responderMCP } from "../../lib/publico.ts";
import { direccionBase } from "../../lib/sitio.ts";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const texto = await req.text();
  let mensaje;
  try {
    if (texto.length > 10_000) throw new Error("demasiado largo");
    mensaje = JSON.parse(texto);
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON no válido" } }, { status: 400 });
  }
  const respuesta = responderMCP(mensaje, direccionBase());
  return respuesta ? Response.json(respuesta) : new Response(null, { status: 202 });
}
