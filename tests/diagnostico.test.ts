import assert from "node:assert";
import { after, before, test } from "node:test";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";
import * as motor from "../lib/motor.ts";

let db: import("pg").PoolClient;
const u: Record<string, Usuario> = {};
const creadas: string[] = [];
let estListo: string;

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `D ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, roles: [rol], name: `D ${clave}`, debeCambiarClave: false };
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

  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version, pagado_en, pagado_por)
     values ('DiagUno', 8, 'Intermedio', $1, $2, $3, now(), $2, 'borrador-1', now(), $4)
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

test("un estudiante tiene como máximo un diagnóstico sin terminar", async () => {
  const estado = JSON.stringify(motor.iniciar(8, 123));
  const primero = await db.query(
    `insert into diagnostico (estudiante_id, estado) values ($1, $2::jsonb) returning id`,
    [estListo, estado],
  );
  await db.query("savepoint sp_unico");
  await assert.rejects(
    db.query(`insert into diagnostico (estudiante_id, estado) values ($1, $2::jsonb)`, [estListo, estado]),
    (err: { code?: string }) => err.code === "23505",
  );
  await db.query("rollback to savepoint sp_unico");
  await db.query("release savepoint sp_unico");

  await db.query(`update diagnostico set terminado_en = now() where id = $1`, [primero.rows[0].id]);
  await db.query(`insert into diagnostico (estudiante_id, estado) values ($1, $2::jsonb)`, [estListo, estado]);
});
