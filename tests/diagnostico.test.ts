import assert from "node:assert";
import { after, before, test } from "node:test";
import { pool } from "../lib/db.ts";
import * as diagnostico from "../lib/diagnostico.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";
import * as motor from "../lib/motor.ts";

let db: import("pg").PoolClient;
const u: Record<string, Usuario> = {};
const creadas: string[] = [];
let estListo: string;
let estConc: string;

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
  await persona("estSin", "estudiante");
  await persona("estPrim", "estudiante");
  await persona("duena", "direccion");
  await escuela.activarRolDocente(pool, u.duena, true);
  u.duena.roles = ["direccion", "docente"];

  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version, pagado_en, pagado_por)
     values ('DiagUno', 8, 'Guía Virtual', $1, $2, $3, now(), $2, 'v1-2027', now(), $4)
     returning id`,
    [u.est1.id, u.papa.id, u.docA.id, u.dir.id],
  );
  estListo = r.rows[0].id;
  await pool.query(`insert into pago (estudiante_id, mes) values ($1, date_trunc('month', now() at time zone 'America/Bogota'))`, [estListo]);
  const r2 = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version, pagado_en, pagado_por)
     values ('DiagConc', 8, 'Guía Virtual', $1, $2, $3, now(), $2, 'v1-2027', now(), $4)
     returning id`,
    [u.est2.id, u.papa.id, u.docA.id, u.dir.id],
  );
  estConc = r2.rows[0].id;
  await pool.query(`insert into pago (estudiante_id, mes) values ($1, date_trunc('month', now() at time zone 'America/Bogota'))`, [estConc]);
  db = await pool.connect();
  await db.query("begin");
});

after(async () => {
  await db.query("rollback");
  db.release();
  await pool.query(`delete from diagnostico where estudiante_id = any($1)`, [[estListo, estConc]]);
  await pool.query(`delete from estudiante where id = any($1)`, [[estListo, estConc]]);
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
  await db.query(`delete from diagnostico where estudiante_id = $1`, [estListo]);
});

test("preguntaActual entrega solo el enunciado, sin respuesta ni semilla", async () => {
  const p = await diagnostico.preguntaActual(db, u.est1, estListo);
  assert.strictEqual(p.terminado, false);
  assert.deepStrictEqual(Object.keys(p).sort(), ["alias", "instruccion", "numero", "terminado", "texto"]);
  assert.strictEqual(p.alias, "DiagUno");
  assert.strictEqual(p.numero, 1);
  assert.ok(typeof p.texto === "string" && p.texto.length > 0);
});

test("permisos de diagnóstico niegan otro estudiante, otro docente, otros roles y sin requisitos", async () => {
  const negado = (pr: Promise<unknown>) => assert.rejects(pr, escuela.SinPermiso);

  for (const quien of [null, u.est2, u.docB, u.papa, u.coord, u.dir]) {
    await negado(diagnostico.preguntaActual(db, quien, estListo));
    await negado(diagnostico.responderDiagnostico(db, quien, estListo, 1, null));
  }
  await negado(diagnostico.preguntaActual(db, { ...u.est1, debeCambiarClave: true }, estListo));
  await negado(diagnostico.preguntaActual(db, { ...u.docA, debeCambiarClave: true }, estListo));

  // Requisitos faltantes (sin autorización, sin pago, sin docente)
  const sinReq = (
    await db.query(
      `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, pagado_en)
       values ('SinReq', 8, 'Guía Virtual', $1, $2, null, null, null) returning id`,
      [u.estSin.id, u.papa.id],
    )
  ).rows[0].id as string;
  await negado(diagnostico.preguntaActual(db, u.estSin, sinReq));
  await db.query(`update estudiante set autorizado_en = now(), autorizado_por = $2, autorizacion_version = 'v1-2027' where id = $1`, [sinReq, u.papa.id]);
  await negado(diagnostico.preguntaActual(db, u.estSin, sinReq));
  await db.query(`insert into pago (estudiante_id, mes) values ($1, date_trunc('month', now() at time zone 'America/Bogota'))`, [sinReq]);
  await negado(diagnostico.preguntaActual(db, u.estSin, sinReq));

  // Grado de primaria
  const prim = (
    await db.query(
      `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizacion_version)
       values ('Prim', 4, 'Guía Virtual', $1, $2, $3, now(), 'v1-2027') returning id`,
      [u.estPrim.id, u.papa.id, u.docA.id],
    )
  ).rows[0].id as string;
  await db.query(`insert into pago (estudiante_id, mes) values ($1, date_trunc('month', now() at time zone 'America/Bogota'))`, [prim]);
  const dePrimaria = await diagnostico.preguntaActual(db, u.estPrim, prim);
  assert.strictEqual(dePrimaria.terminado, false);

  // Docente asignado y Dirección con rol doble asignada sí pueden
  const porDoc = await diagnostico.preguntaActual(db, u.docA, estListo);
  assert.strictEqual(porDoc.terminado, false);

  await db.query(`update estudiante set docente_id = $2 where id = $1`, [sinReq, u.duena.id]);
  const porDuena = await diagnostico.preguntaActual(db, u.duena, sinReq);
  assert.strictEqual(porDuena.terminado, false);
});

test("responderDiagnostico avanza, acepta No sé y termina sin decir si acertó", async () => {
  let actual = await diagnostico.preguntaActual(db, u.est1, estListo);
  assert.strictEqual(actual.terminado, false);

  await assert.rejects(diagnostico.responderDiagnostico(db, u.est1, estListo, 1, "abc"), /Escribe un número/);
  const sigue = await diagnostico.preguntaActual(db, u.est1, estListo);
  assert.strictEqual(sigue.terminado, false);
  if (!sigue.terminado) assert.strictEqual(sigue.numero, 1);

  const p2 = await diagnostico.responderDiagnostico(db, u.est1, estListo, 1, "10");
  assert.strictEqual(p2.terminado, false);
  assert.deepStrictEqual(Object.keys(p2).sort(), ["alias", "instruccion", "numero", "terminado", "texto"]);
  if (!p2.terminado) assert.strictEqual(p2.numero, 2);

  actual = p2;
  let guard = 0;
  while (!actual.terminado && guard < motor.MAXIMO + 2) {
    actual = await diagnostico.responderDiagnostico(db, u.est1, estListo, actual.numero, null);
    guard++;
  }
  assert.strictEqual(actual.terminado, true);
  assert.deepStrictEqual(Object.keys(actual).sort(), ["alias", "respondidas", "terminado"]);

  const { rows } = await db.query(`select terminado_en from diagnostico where estudiante_id = $1`, [estListo]);
  assert.ok(rows[0].terminado_en instanceof Date);

  // Resultado para el estudiante: solo lo suyo y sin respuestas ni semillas
  const res = await diagnostico.resultadoDe(db, u.est1, estListo);
  assert.ok(res);
  assert.deepStrictEqual(Object.keys(res).sort(), ["alias", "fuertes", "grado", "hilos", "nivel", "reforzar"]);
  assert.ok(res.nivel >= 1 && res.nivel <= 11 && res.hilos.length === 5);
  assert.ok(res.fuertes.length <= 4 && res.reforzar.length <= 4);
  await assert.rejects(diagnostico.resultadoDe(db, u.est2, estListo), /Sin permiso|permiso/i);
  await db.query(`delete from diagnostico where estudiante_id = $1`, [estListo]);
  assert.strictEqual(await diagnostico.resultadoDe(db, u.est1, estListo), null, "sin diagnóstico terminado no hay resultado");
});

test("enviar la misma pregunta dos veces no cuenta doble", async () => {
  const p1 = await diagnostico.preguntaActual(pool, u.est2, estConc);
  assert.strictEqual(p1.terminado, false);
  if (p1.terminado) return;
  assert.strictEqual(p1.numero, 1);

  const r1 = await diagnostico.responderDiagnostico(pool, u.est2, estConc, 1, "5");
  assert.strictEqual(r1.terminado, false);
  if (!r1.terminado) assert.strictEqual(r1.numero, 2);

  // Reenvío del mismo número de pregunta: no suma otra respuesta
  const repetida = await diagnostico.responderDiagnostico(pool, u.est2, estConc, 1, "9");
  assert.strictEqual(repetida.terminado, false);
  if (!repetida.terminado) assert.strictEqual(repetida.numero, 2);

  let fila = await pool.query(`select jsonb_array_length(estado->'respuestas')::int as n from diagnostico where estudiante_id = $1 and terminado_en is null`, [estConc]);
  assert.strictEqual(fila.rows[0].n, 1);

  // Dos envíos simultáneos para la pregunta 2: solo uno avanza
  await Promise.all([
    diagnostico.responderDiagnostico(pool, u.est2, estConc, 2, "7"),
    diagnostico.responderDiagnostico(pool, u.est2, estConc, 2, null),
  ]);
  fila = await pool.query(`select jsonb_array_length(estado->'respuestas')::int as n from diagnostico where estudiante_id = $1 and terminado_en is null`, [estConc]);
  assert.strictEqual(fila.rows[0].n, 2);
});

test("fichaDe respeta permisos por rol y resume el diagnóstico", async () => {
  const negado = (pr: Promise<unknown>) => assert.rejects(pr, escuela.SinPermiso);
  for (const quien of [null, u.est1, u.est2, u.papa, u.docB, { ...u.docA, debeCambiarClave: true }, { ...u.dir, debeCambiarClave: true }]) {
    await negado(diagnostico.fichaDe(db, quien, estListo));
  }

  // Simular diagnóstico con 2 fallos en E3 para generar empezar y vacíos
  await db.query(`delete from diagnostico where estudiante_id = $1`, [estListo]);
  const est = motor.iniciar(8, 77);
  motor.responder(est, null);
  motor.responder(est, null);
  await db.query(
    `insert into diagnostico (estudiante_id, estado) values ($1, $2::jsonb)`,
    [estListo, JSON.stringify(est)],
  );

  const fDir = await diagnostico.fichaDe(db, u.dir, estListo);
  assert.strictEqual(fDir.puedeEditar, false);
  const fCoord = await diagnostico.fichaDe(db, u.coord, estListo);
  assert.strictEqual(fCoord.puedeEditar, false);
  const fDoc = await diagnostico.fichaDe(db, u.docA, estListo);
  assert.strictEqual(fDoc.puedeEditar, true);
  const fDuenaOtro = await diagnostico.fichaDe(db, u.duena, estListo);
  assert.strictEqual(fDuenaOtro.puedeEditar, false);

  await db.query(`update estudiante set docente_id = $2 where id = $1`, [estListo, u.duena.id]);
  const fDuenaSuyo = await diagnostico.fichaDe(db, u.duena, estListo);
  assert.strictEqual(fDuenaSuyo.puedeEditar, true);

  assert.ok(fDoc.diagnostico);
  assert.deepStrictEqual(fDoc.diagnostico.resumen.vacios, ["E3"]);
  assert.strictEqual(fDoc.diagnostico.empezarConGuia[0].skill, "E3");
  assert.strictEqual(fDoc.diagnostico.empezarConGuia[0].nombre, motor.SKILLS.E3.nombre);
  assert.strictEqual(fDoc.diagnostico.empezarConGuia[0].ensenar, motor.SKILLS.E3.ensenar);
  assert.strictEqual(fDoc.diagnostico.fallos.length, 2);
  assert.strictEqual(fDoc.diagnostico.fallos[0].dada, "No sé");
});
