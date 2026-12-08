import assert from "node:assert";
import { after, before, test } from "node:test";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";

let db: import("pg").PoolClient;
const u: Record<string, Usuario> = {};
const creadas: string[] = [];
let estListo: string;

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `P ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, roles: [rol], name: `P ${clave}`, debeCambiarClave: false };
  return c;
}

before(async () => {
  await persona("dir", "direccion");
  await persona("coord", "coordinacion");
  await persona("docA", "docente");
  await persona("docB", "docente");
  await persona("papa", "acudiente");
  await persona("est1", "estudiante");
  await persona("est2", "estudiante");
  await persona("duena", "direccion");
  await escuela.activarRolDocente(pool, u.duena, true);
  u.duena.roles = ["direccion", "docente"];

  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version, pagado_en, pagado_por)
     values ('PracUno', 8, 'Intermedio', $1, $2, $3, now(), $2, 'borrador-1', now(), $4)
     returning id`,
    [u.est1.id, u.papa.id, u.docA.id, u.dir.id],
  );
  estListo = r.rows[0].id;
  db = await pool.connect();
  await db.query("begin");
});

after(async () => {
  await db.query("rollback");
  db.release();
  await pool.query(`delete from estudiante where id = $1`, [estListo]);
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

test("tablas tarea y respuesta garantizan orden único por tarea y borrado en cascada", async () => {
  const t = (
    await db.query(
      `insert into tarea (estudiante_id, habilidad, total, semilla, creada_por)
       values ($1, 'N1', 5, 42, $2) returning id`,
      [estListo, u.docA.id],
    )
  ).rows[0].id as string;

  await db.query(
    `insert into respuesta (tarea_id, orden, enunciado, dada, esperada, correcta, causa)
     values ($1, 1, '3 × 4', '12', '12', true, null)`,
    [t],
  );

  await db.query("savepoint sp_resp");
  await assert.rejects(
    db.query(
      `insert into respuesta (tarea_id, orden, enunciado, dada, esperada, correcta, causa)
       values ($1, 1, '3 × 4', '7', '12', false, 'Sumó')`,
      [t],
    ),
    (err: { code?: string }) => err.code === "23505",
  );
  await db.query("rollback to savepoint sp_resp");
  await db.query("release savepoint sp_resp");

  await db.query(`delete from tarea where id = $1`, [t]);
  const r = await db.query(`select count(*)::int as n from respuesta where tarea_id = $1`, [t]);
  assert.strictEqual(r.rows[0].n, 0);
});
