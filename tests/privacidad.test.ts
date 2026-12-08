import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import pg from "pg";
import * as clases from "../lib/clases.ts";
import { borrarEstudiante, exportarDatos } from "../lib/datos.ts";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";

const u: Record<string, Usuario> = {};
const creadas: string[] = [];
const estudiantes: string[] = [];

// Conexión con el usuario de permisos mínimos, si ya se creó con scripts/rol-app.ts
const ARCHIVO = ".env.app.test.local";
const limitada = existsSync(ARCHIVO)
  ? new pg.Pool({ connectionString: readFileSync(ARCHIVO, "utf8").match(/^DATABASE_URL=(.+)$/m)![1].trim(), max: 2 })
  : null;

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `Pv ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, roles: [rol], name: `Pv ${clave}`, debeCambiarClave: false };
}
async function estudiante(alias: string, cuenta: string, acudiente: string) {
  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version)
     values ($1, 7, 'Guía Virtual', $2, $3, $4, now(), $3, 'borrador-1') returning id`,
    [alias, u[cuenta].id, u[acudiente].id, u.doc.id],
  );
  estudiantes.push(r.rows[0].id);
  await pool.query(`insert into pago (estudiante_id, mes) values ($1, date_trunc('month', now() at time zone 'America/Bogota'))`, [r.rows[0].id]);
  return r.rows[0].id as string;
}
const ficha = async (quien: Usuario, id: string) => (await escuela.listarEstudiantes(pool, quien)).find((e) => e.id === id)!;
const contar = async (sql: string, valor: string) => (await pool.query(sql, [valor])).rows.length;
const manana = () => new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
const agendar = (id: string) =>
  clases.programarClase(pool, u.doc, { estudianteId: id, fecha: manana(), hora: "16:00", tema: "Repaso", enlace: "" });

let uno: string, dos: string;

before(async () => {
  await persona("dir", "direccion");
  await persona("doc", "docente");
  await persona("papa", "acudiente");
  await persona("otro", "acudiente");
  await persona("a1", "estudiante");
  await persona("a2", "estudiante");
  uno = await estudiante("PrivUno", "a1", "papa");
  dos = await estudiante("PrivDos", "a2", "papa");
});

after(async () => {
  await limitada?.end();
  await pool.query(`delete from estudiante where id = any($1)`, [estudiantes]);
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

test("si cambia el texto, la autorización anterior no sirve y se vuelve a pedir", async () => {
  await pool.query(`update estudiante set autorizacion_version = 'anterior' where id = $1`, [uno]);
  const antes = await ficha(u.papa, uno);
  assert.strictEqual(antes.autorizado_en, null);
  assert.strictEqual(antes.autorizacion_vencida, true);
  await assert.rejects(agendar(uno), escuela.SinPermiso);
  await escuela.autorizar(pool, u.papa, uno);
  const despues = await ficha(u.papa, uno);
  assert.ok(despues.autorizado_en);
  assert.strictEqual(despues.autorizacion_vencida, false);
});

test("solo su acudiente la retira; se cancelan las clases por venir y se detiene el trabajo", async () => {
  await agendar(uno);
  for (const quien of [u.otro, u.doc, u.dir, u.a1, null]) {
    await assert.rejects(escuela.retirarAutorizacion(pool, quien, uno), escuela.SinPermiso);
  }
  await escuela.retirarAutorizacion(pool, u.papa, uno);
  const e = await ficha(u.papa, uno);
  assert.strictEqual(e.autorizado_en, null);
  assert.ok(e.autorizacion_retirada_en);
  const [clase] = await clases.clasesDe(pool, u.doc, uno);
  assert.strictEqual(clase.estado, "cancelada");
  assert.strictEqual(clase.se_repone, null); // no descuenta del plan
  await assert.rejects(agendar(uno), escuela.SinPermiso);
  await escuela.autorizar(pool, u.papa, uno);
  assert.strictEqual((await ficha(u.papa, uno)).autorizacion_retirada_en, null);
});

test("solo Dirección saca la copia, y la copia no lleva claves", async () => {
  for (const quien of [u.doc, u.papa, u.a1, null]) {
    await assert.rejects(exportarDatos(pool, quien, uno), escuela.SinPermiso);
  }
  const datos = await exportarDatos(pool, u.dir, uno);
  assert.strictEqual(datos.estudiante.alias, "PrivUno");
  assert.strictEqual(datos.clases.length, 1);
  assert.strictEqual(datos.pagos.length, 1);
  assert.doesNotMatch(JSON.stringify(datos), /password|token|clave/i);
});

test("borrar pide el apodo, no deja restos y conserva al acudiente con otro hijo", async () => {
  for (const quien of [u.doc, u.papa, u.a1, null]) {
    await assert.rejects(borrarEstudiante(pool, quien, uno, "PrivUno"), escuela.SinPermiso);
  }
  await assert.rejects(borrarEstudiante(pool, u.dir, uno, "privuno"), /escribe el apodo/);
  assert.strictEqual(await contar(`select 1 from estudiante where id = $1`, uno), 1);

  // Con el usuario limitado cuando existe: así se comprueba que le bastan sus permisos
  const conexion = limitada ?? pool;
  await borrarEstudiante(conexion, u.dir, uno, "PrivUno");
  for (const tabla of ["clase", "pago", "tarea", "diagnostico"]) {
    assert.strictEqual(await contar(`select 1 from ${tabla} where estudiante_id = $1`, uno), 0, tabla);
  }
  assert.strictEqual(await contar(`select 1 from "user" where id = $1`, u.a1.id), 0);
  assert.strictEqual(await contar(`select 1 from account where "userId" = $1`, u.a1.id), 0);
  assert.strictEqual(await contar(`select 1 from "user" where id = $1`, u.papa.id), 1);

  await borrarEstudiante(conexion, u.dir, dos, "PrivDos");
  assert.strictEqual(await contar(`select 1 from "user" where id = $1`, u.papa.id), 0);
  assert.strictEqual(await contar(`select 1 from account where "userId" = $1`, u.papa.id), 0);
  // Queda constancia del borrado
  assert.strictEqual(await contar(`select 1 from auditoria where accion = 'borrar_estudiante' and objeto = $1`, `estudiante:${uno}`), 1);
});

test("el usuario de la aplicación no puede cambiar la estructura ni la auditoría", { skip: !limitada && "falta crearlo" }, async () => {
  const { rows } = await limitada!.query(`select current_user as yo`);
  assert.strictEqual(rows[0].yo, "app_exploradores");
  for (const sql of [
    `create table prueba_permiso (id int)`,
    `alter table estudiante add column prueba int`,
    `drop table pago`,
    `truncate respuesta`,
    `update auditoria set accion = 'x' where false`,
    `delete from auditoria where false`,
    `select * from migracion`,
    `create role intruso`,
  ]) {
    await assert.rejects(limitada!.query(sql), /permission denied|must be owner/, sql);
  }
});
