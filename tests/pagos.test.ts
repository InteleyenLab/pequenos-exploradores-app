import assert from "node:assert";
import { after, before, test } from "node:test";
import * as clases from "../lib/clases.ts";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";
import { historialDePagos, mesActual, mesVecino, usoDelMes } from "../lib/pagos.ts";

const u: Record<string, Usuario> = {};
const creadas: string[] = [];
let est: string;

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `P ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, roles: [rol], name: `P ${clave}`, debeCambiarClave: false };
}
const vigente = async (hoy: string) =>
  !!(await pool.query(`select pago_vigente($1, $2::date) as p`, [est, hoy])).rows[0].p;
const miEstudiante = async () => (await escuela.listarEstudiantes(pool, u.papa))[0];

before(async () => {
  await persona("dir", "direccion");
  await persona("doc", "docente");
  await persona("papa", "acudiente");
  await persona("alumno", "estudiante");
  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version)
     values ('PagoUno', 7, 'Guía Virtual', $1, $2, $3, now(), $2, 'borrador-1') returning id`,
    [u.alumno.id, u.papa.id, u.doc.id],
  );
  est = r.rows[0].id;
});

after(async () => {
  await pool.query(`delete from estudiante where id = $1`, [est]);
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

test("el mes es el de Colombia", () => {
  assert.strictEqual(mesActual(new Date("2027-01-01T03:00:00Z")), "2026-12");
  assert.strictEqual(mesVecino("2026-12", 1), "2027-01");
  assert.strictEqual(mesVecino("2027-01", -1), "2026-12");
});

test("al día: el mes pagado, y el siguiente solo hasta el día 5", async () => {
  assert.strictEqual(await vigente("2027-03-10"), false);
  await pool.query(`insert into pago (estudiante_id, mes) values ($1, '2027-03-01')`, [est]);
  assert.strictEqual(await vigente("2027-03-31"), true);
  assert.strictEqual(await vigente("2027-04-05"), true);
  assert.strictEqual(await vigente("2027-04-06"), false);
  assert.strictEqual(await vigente("2027-05-01"), false);
  assert.strictEqual(await vigente("2027-02-28"), false);
  await pool.query(`delete from pago where estudiante_id = $1`, [est]);
});

test("solo Dirección confirma, quita y ve el historial", async () => {
  for (const quien of [u.doc, u.papa, u.alumno, null]) {
    await assert.rejects(escuela.marcarPago(pool, quien, est, true), escuela.SinPermiso);
    await assert.rejects(historialDePagos(pool, quien), escuela.SinPermiso);
  }
  await assert.rejects(escuela.marcarPago(pool, u.dir, est, true, mesVecino(mesActual(), 3)), /Mes no válido/);
  assert.strictEqual((await miEstudiante()).mes_pagado, false);
  await escuela.marcarPago(pool, u.dir, est, true);
  await escuela.marcarPago(pool, u.dir, est, true); // repetir no duplica
  assert.strictEqual((await miEstudiante()).mes_pagado, true);
  assert.strictEqual((await historialDePagos(pool, u.dir)).filter((p) => p.estudiante_id === est).length, 1);
  await escuela.marcarPago(pool, u.dir, est, false);
  assert.strictEqual((await miEstudiante()).mes_pagado, false);
});

test("sin pago no se agenda, pero sí se cierra lo ya agendado; el uso cuenta lo dado", async () => {
  const datos = { estudianteId: est, tema: "Uso", notaInterna: "", mensajeFamilia: "" };
  const manana = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
  await assert.rejects(
    clases.programarClase(pool, u.doc, { estudianteId: est, fecha: manana, hora: "16:00", tema: "Uso", enlace: "" }),
    escuela.SinPermiso,
  );
  const hoy = new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);
  await assert.rejects(
    clases.registrarClase(pool, u.doc, { ...datos, fecha: hoy, hora: "00:05", duracion: 5 }),
    clases.DatoInvalido,
  );
  await clases.registrarClase(pool, u.doc, { ...datos, fecha: hoy, hora: "00:05", duracion: 90 });
  const lista = await clases.clasesDe(pool, u.doc, est);
  assert.strictEqual(usoDelMes(lista, "Guía Virtual"), "1 de 4 clases");
  assert.strictEqual(usoDelMes(lista, "Explorador"), "Sin clases en su plan");
  const base = lista[0];
  const canceladas = [
    { ...base, estado: "cancelada" as const, se_repone: false }, // cuenta como dada
    { ...base, estado: "cancelada" as const, se_repone: true }, // se repone: no cuenta
  ];
  assert.strictEqual(usoDelMes(canceladas, "Guía Virtual"), "1 de 4 clases");
});
