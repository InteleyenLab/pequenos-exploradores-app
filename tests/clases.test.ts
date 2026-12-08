import assert from "node:assert";
import { after, before, test } from "node:test";
import * as clases from "../lib/clases.ts";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";

const u: Record<string, Usuario> = {};
const creadas: string[] = [];
let est: string;

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `C ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, roles: [rol], name: `C ${clave}`, debeCambiarClave: false };
}
const hoy = new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);
const enUnaSemana = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);

before(async () => {
  await persona("dir", "direccion");
  await persona("coord", "coordinacion");
  await persona("docA", "docente");
  await persona("docB", "docente");
  await persona("papa", "acudiente");
  await persona("otro", "acudiente");
  await persona("alumno", "estudiante");
  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version, pagado_en, pagado_por)
     values ('ClaseUno', 7, 'Inicial', $1, $2, $3, now(), $2, 'borrador-1', now(), $4) returning id`,
    [u.alumno.id, u.papa.id, u.docA.id, u.dir.id],
  );
  est = r.rows[0].id;
});

after(async () => {
  await pool.query(`delete from estudiante where id = $1`, [est]);
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

test("la hora se guarda como hora de Colombia y las fechas falsas se rechazan", () => {
  assert.strictEqual(clases.fechaColombia("2027-01-15", "15:30").toISOString(), "2027-01-15T20:30:00.000Z");
  assert.strictEqual(clases.fechaColombia("2027-01-15", "23:30").toISOString(), "2027-01-16T04:30:00.000Z");
  assert.throws(() => clases.fechaColombia("2027-02-31", "10:00"), clases.DatoInvalido);
  assert.throws(() => clases.fechaColombia("", "10:00"), clases.DatoInvalido);
  assert.strictEqual(clases.enlaceSeguro(""), null);
  assert.strictEqual(clases.enlaceSeguro("https://meet.google.com/abc"), "https://meet.google.com/abc");
  assert.throws(() => clases.enlaceSeguro("javascript:alert(1)"), clases.DatoInvalido);
  assert.throws(() => clases.enlaceSeguro("http://zoom.us/1"), clases.DatoInvalido);
});

test("solo el docente asignado programa, registra y cancela", async () => {
  const datos = { estudianteId: est, fecha: enUnaSemana, hora: "16:00", tema: "Fracciones", enlace: "" };
  for (const quien of [u.docB, u.dir, u.coord, u.papa, u.alumno, null]) {
    await assert.rejects(clases.programarClase(pool, quien, datos), escuela.SinPermiso);
  }
  await assert.rejects(clases.programarClase(pool, u.docA, { ...datos, fecha: "2020-01-01" }), clases.DatoInvalido);
  const id = await clases.programarClase(pool, u.docA, datos);
  await assert.rejects(clases.cancelarClase(pool, u.docB, est, id), escuela.SinPermiso);
  await clases.cancelarClase(pool, u.docA, est, id);
  await assert.rejects(clases.cancelarClase(pool, u.docA, est, id), clases.DatoInvalido);
});

test("acudiente y estudiante nunca reciben la nota interna", async () => {
  await clases.registrarClase(pool, u.docA, {
    estudianteId: est, fecha: hoy, hora: "00:05", tema: "Suma de fracciones",
    notaInterna: "SECRETO-INTERNO", mensajeFamilia: "Trabajó muy bien.",
  });
  const equipo = await clases.clasesDe(pool, u.docA, est);
  assert.ok(equipo.some((c) => c.nota_interna === "SECRETO-INTERNO"));
  assert.ok((await clases.clasesDe(pool, u.coord, est)).some((c) => c.nota_interna === "SECRETO-INTERNO"));

  const familia = await clases.clasesDe(pool, u.papa, est);
  assert.ok(familia.some((c) => c.mensaje_familia === "Trabajó muy bien."));
  assert.ok(familia.every((c) => !("nota_interna" in c)));
  const alumno = await clases.clasesDe(pool, u.alumno, est);
  assert.ok(alumno.every((c) => !("nota_interna" in c) && !("mensaje_familia" in c)));

  await assert.rejects(clases.clasesDe(pool, u.otro, est), escuela.SinPermiso);
  await assert.rejects(clases.clasesDe(pool, u.docB, est), escuela.SinPermiso);
});

test("el resumen semanal no lleva notas internas y solo lo arma su docente", async () => {
  const texto = await clases.resumenSemanal(pool, u.docA, est);
  assert.match(texto, /ClaseUno/);
  assert.match(texto, /Suma de fracciones/);
  assert.match(texto, /Trabajó muy bien\./);
  assert.doesNotMatch(texto, /SECRETO-INTERNO/);
  for (const quien of [u.docB, u.papa, u.alumno, u.coord]) {
    await assert.rejects(clases.resumenSemanal(pool, quien, est), escuela.SinPermiso);
  }
});

test("el tablero es solo de dirección y coordinación", async () => {
  const fila = (await clases.tablero(pool, u.coord)).find((f) => f.id === est);
  assert.ok(fila?.ultima_clase);
  assert.strictEqual(clases.sinClaseReciente(fila!), false);
  assert.strictEqual(fila!.practicas_pendientes, 0);
  for (const quien of [u.docA, u.papa, u.alumno]) {
    await assert.rejects(clases.tablero(pool, quien), escuela.SinPermiso);
  }
});
