// Quién está conectado. Cada pantalla abierta manda un latido cada minuto; el inicio y la salida quedan en la auditoría.
import { exigir, type Db, type Usuario } from "./escuela.ts";
import { anotar } from "./privacidad.ts";
import type { Rol } from "./reglas.ts";

export const MINUTOS_CONECTADO = 3;
const MINUTOS_SESION_NUEVA = 10;

export async function latido(db: Db, u: Usuario | null): Promise<void> {
  if (!u) return;
  // Una sesión nueva empieza cuando no había latido o el último fue hace más de 10 minutos
  const { rows } = await db.query(
    `with antes as (select visto_en from presencia where usuario_id = $1),
          puesto as (
            insert into presencia (usuario_id, visto_en) values ($1, now())
            on conflict (usuario_id) do update set visto_en = now() returning 1)
     select not exists (select 1 from antes where visto_en > now() - make_interval(mins => $2)) as nueva`,
    [u.id, MINUTOS_SESION_NUEVA],
  );
  if (rows[0]?.nueva) await anotar(db, u.id, "conexion", `usuario:${u.id}`);
}

export async function salida(db: Db, u: Usuario | null): Promise<void> {
  if (!u) return;
  const { rowCount } = await db.query(`delete from presencia where usuario_id = $1`, [u.id]);
  if (rowCount) await anotar(db, u.id, "desconexion", `usuario:${u.id}`);
}

export type Conectado = { id: string; name: string; rol: Rol; visto_en: Date };
export type Movimiento = { name: string; rol: Rol; accion: "conexion" | "desconexion"; creado_en: Date };

// Para la dirección y la coordinación: quién está en línea y los últimos movimientos
export async function conexiones(db: Db, u: Usuario | null): Promise<{ conectados: Conectado[]; movimientos: Movimiento[] }> {
  exigir(u, "ver_tablero");
  const [c, m] = await Promise.all([
    db.query(
      `select p.usuario_id as id, us.name, us.rol, p.visto_en
         from presencia p join "user" us on us.id = p.usuario_id
        where p.visto_en > now() - make_interval(mins => $1)
        order by us.rol, us.name`,
      [MINUTOS_CONECTADO],
    ),
    db.query(
      `select us.name, us.rol, a.accion, a.creado_en
         from auditoria a join "user" us on us.id = a.usuario_id
        where a.accion in ('conexion', 'desconexion')
        order by a.creado_en desc limit 30`,
    ),
  ]);
  return { conectados: c.rows as Conectado[], movimientos: m.rows as Movimiento[] };
}
