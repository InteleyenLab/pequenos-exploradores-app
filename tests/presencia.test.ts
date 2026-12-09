import assert from "node:assert";
import { after, before, test } from "node:test";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";
import * as presencia from "../lib/presencia.ts";

const u: Record<string, Usuario> = {};
const creadas: string[] = [];

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `Pr ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, roles: [rol], name: `Pr ${clave}`, debeCambiarClave: false };
}

before(async () => {
  await persona("dir", "direccion");
  await persona("coord", "coordinacion");
  await persona("est", "estudiante");
  await persona("doc", "docente");
});

after(async () => {
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

test("el latido marca conectado, registra la entrada una sola vez y la salida", async () => {
  await presencia.latido(pool, u.est);
  await presencia.latido(pool, u.est);
  await presencia.latido(pool, u.est);
  const entradas = await pool.query(`select count(*)::int as n from auditoria where usuario_id = $1 and accion = 'conexion'`, [u.est.id]);
  assert.strictEqual(entradas.rows[0].n, 1, "tres latidos seguidos son una sola entrada");

  const v = await presencia.conexiones(pool, u.dir);
  assert.ok(v.conectados.some((c) => c.id === u.est.id));
  assert.ok(v.movimientos.some((m) => m.name === "Pr est" && m.accion === "conexion"));

  await presencia.salida(pool, u.est);
  const despues = await presencia.conexiones(pool, u.dir);
  assert.ok(!despues.conectados.some((c) => c.id === u.est.id), "al salir ya no aparece conectado");
  assert.ok(despues.movimientos.some((m) => m.name === "Pr est" && m.accion === "desconexion"));
  await presencia.salida(pool, u.est);
  const salidas = await pool.query(`select count(*)::int as n from auditoria where usuario_id = $1 and accion = 'desconexion'`, [u.est.id]);
  assert.strictEqual(salidas.rows[0].n, 1, "salir dos veces no duplica el registro");
});

test("un latido viejo (más de 3 minutos) no cuenta como conectado y una sesión nueva vuelve a registrarse", async () => {
  await presencia.latido(pool, u.doc);
  await pool.query(`update presencia set visto_en = now() - interval '20 minutes' where usuario_id = $1`, [u.doc.id]);
  assert.ok(!(await presencia.conexiones(pool, u.coord)).conectados.some((c) => c.id === u.doc.id));
  await presencia.latido(pool, u.doc);
  const n = await pool.query(`select count(*)::int as n from auditoria where usuario_id = $1 and accion = 'conexion'`, [u.doc.id]);
  assert.strictEqual(n.rows[0].n, 2);
  assert.ok((await presencia.conexiones(pool, u.coord)).conectados.some((c) => c.id === u.doc.id));
});

test("solo la dirección y la coordinación ven quién está conectado", async () => {
  for (const quien of [null, u.est, u.doc]) await assert.rejects(presencia.conexiones(pool, quien), escuela.SinPermiso);
  assert.ok(await presencia.conexiones(pool, u.coord));
});
