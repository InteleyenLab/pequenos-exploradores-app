import { exportarDatos } from "../../../../lib/datos.ts";
import { pool } from "../../../../lib/db.ts";
import { SinPermiso } from "../../../../lib/escuela.ts";
import { usuarioActual } from "../../../../lib/sesion.ts";

// Copia de los datos de un estudiante como archivo descargable. Solo Dirección.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const datos = await exportarDatos(pool, await usuarioActual(), id);
    return new Response(JSON.stringify(datos, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": `attachment; filename="datos-estudiante-${new Date().toISOString().slice(0, 10)}.json"`,
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof SinPermiso) return new Response("Sin permiso", { status: 403 });
    throw e;
  }
}
