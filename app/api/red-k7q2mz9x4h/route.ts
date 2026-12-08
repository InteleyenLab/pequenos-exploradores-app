// TEMPORAL: para ver qué cabeceras de dirección entrega Hostinger. Se borra en la siguiente publicación.
// Solo devuelve al visitante las de su propia petición.
export const dynamic = "force-dynamic";

export function GET(peticion: Request) {
  const dato: Record<string, string> = {};
  for (const [nombre, valor] of peticion.headers) {
    if (/ip|forward|client|real|via|hcdn|connecting/i.test(nombre)) dato[nombre] = valor;
  }
  return Response.json({ cabeceras: [...peticion.headers.keys()], red: dato }, { headers: { "cache-control": "no-store" } });
}
