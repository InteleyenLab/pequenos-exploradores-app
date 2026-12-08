import { DatoInvalido, eventoCalendarioDe } from "../../../../lib/clases.ts";
import { pool } from "../../../../lib/db.ts";
import { SinPermiso } from "../../../../lib/escuela.ts";
import { usuarioActual } from "../../../../lib/sesion.ts";
import { direccionBase } from "../../../../lib/sitio.ts";

// Archivo .ics de una clase pendiente. Solo para quien ya puede ver esa clase.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const ics = await eventoCalendarioDe(pool, await usuarioActual(), id, direccionBase());
    return new Response(ics, {
      headers: {
        "content-type": "text/calendar; charset=utf-8",
        "content-disposition": 'attachment; filename="clase-exploradores.ics"',
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof SinPermiso) return new Response("Sin permiso", { status: 403 });
    if (e instanceof DatoInvalido) return new Response(e.message, { status: 400 });
    throw e;
  }
}
