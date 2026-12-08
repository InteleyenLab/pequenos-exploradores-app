import assert from "node:assert";
import { after, before, test } from "node:test";
import { pool } from "../lib/db.ts";
import * as diagnostico from "../lib/diagnostico.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";
import { EXPLICACION_ESTUDIANTE } from "../lib/explicaciones.ts";
import * as motor from "../lib/motor.ts";
import * as practica from "../lib/practica.ts";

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
  await pool.query(`delete from diagnostico where estudiante_id = $1`, [estListo]);
  await pool.query(`delete from tarea where estudiante_id = $1`, [estListo]);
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

test("solo el docente asignado puede asignar práctica y requiere estudiante listo", async () => {
  const negado = (pr: Promise<unknown>) => assert.rejects(pr, escuela.SinPermiso);
  for (const quien of [null, u.docB, u.dir, u.coord, u.est1, u.papa, { ...u.docA, debeCambiarClave: true }]) {
    await negado(practica.asignarTarea(db, quien, estListo, "N1"));
  }

  // Estudiante sin requisitos no puede recibir tarea
  const sinReq = (
    await db.query(
      `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, pagado_en)
       values ('SinListo', 8, 'Inicial', $1, $2, $3, null, null) returning id`,
      [u.est2.id, u.papa.id, u.docA.id],
    )
  ).rows[0].id as string;
  await negado(practica.asignarTarea(db, u.docA, sinReq, "N1"));

  await assert.rejects(practica.asignarTarea(db, u.docA, estListo, "NO_EXISTE"), /Habilidad/);

  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "N1");
  assert.ok(tareaId);

  // Dirección con rol doble cuando está asignada como docente sí puede
  await db.query(`update estudiante set docente_id = $2 where id = $1`, [estListo, u.duena.id]);
  await practica.asignarTarea(db, u.duena, estListo, "S2a");

  const lista = await practica.tareasDe(db, u.duena, estListo);
  assert.strictEqual(lista.length, 2);
  assert.strictEqual(lista[0].resueltos, 0);
  assert.strictEqual(lista[0].aciertos, 0);
  await db.query(`update estudiante set docente_id = $2 where id = $1`, [estListo, u.docA.id]);
});

test("preguntaDeTarea envía solo enunciado y solo al estudiante dueño", async () => {
  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "N1");
  const negado = (pr: Promise<unknown>) => assert.rejects(pr, escuela.SinPermiso);
  for (const quien of [null, u.est2, u.docA, u.dir, u.coord, u.papa, { ...u.est1, debeCambiarClave: true }]) {
    await negado(practica.preguntaDeTarea(db, quien, tareaId));
    await negado(practica.responderTarea(db, quien, tareaId, 1, "10"));
  }

  const p = await practica.preguntaDeTarea(db, u.est1, tareaId);
  assert.strictEqual(p.terminada, false);
  assert.deepStrictEqual(Object.keys(p).sort(), ["nombre", "orden", "skill", "tareaId", "terminada", "texto", "total"]);
  if (!p.terminada) {
    assert.strictEqual(p.orden, 1);
    assert.strictEqual(p.total, 5);
  }
});

test("responderTarea califica en servidor, no supera total ni cuenta envíos repetidos", async () => {
  // Usar pool directamente sobre una tarea nueva para probar también envíos simultáneos
  const tareaId = await practica.asignarTarea(pool, u.docA, estListo, "N3", 3);
  const tRow = (await pool.query(`select semilla from tarea where id = $1`, [tareaId])).rows[0];
  const semilla = Number(tRow.semilla);

  await assert.rejects(practica.responderTarea(pool, u.est1, tareaId, 1, "abc"), /Escribe un número/);

  // Ejercicio 1: responder con el error típico (de izquierda a derecha)
  const item1 = motor.crearItem("N3", semilla);
  const mal1 = motor.texto(item1.errores[0][0]);
  const r1 = await practica.responderTarea(pool, u.est1, tareaId, 1, mal1);
  assert.strictEqual(r1.correcta, false);
  assert.strictEqual(r1.esperada, motor.texto(item1.respuesta));
  assert.strictEqual(r1.causa, item1.errores[0][1]);
  assert.strictEqual(r1.terminada, false);
  assert.strictEqual(r1.aciertos, 0);

  // Reenviar orden 1 no inserta ni cambia el resultado
  const rep1 = await practica.responderTarea(pool, u.est1, tareaId, 1, motor.texto(item1.respuesta));
  assert.strictEqual(rep1.correcta, false);
  let count = (await pool.query(`select count(*)::int as n from respuesta where tarea_id = $1`, [tareaId])).rows[0].n;
  assert.strictEqual(count, 1);

  // Ejercicio 2: dos envíos concurrentes en paralelo solo insertan una fila
  const item2 = motor.crearItem("N3", (semilla + 7919) >>> 0);
  const [c1, c2] = await Promise.all([
    practica.responderTarea(pool, u.est1, tareaId, 2, motor.texto(item2.respuesta)),
    practica.responderTarea(pool, u.est1, tareaId, 2, "999999"),
  ]);
  count = (await pool.query(`select count(*)::int as n from respuesta where tarea_id = $1`, [tareaId])).rows[0].n;
  assert.strictEqual(count, 2);
  assert.strictEqual(c1.orden, 2);
  assert.strictEqual(c2.orden, 2);

  // Ejercicio 3: termina la práctica
  const item3 = motor.crearItem("N3", (semilla + 2 * 7919) >>> 0);
  const r3 = await practica.responderTarea(pool, u.est1, tareaId, 3, motor.texto(item3.respuesta));
  assert.strictEqual(r3.correcta, true);
  assert.strictEqual(r3.terminada, true);
  assert.strictEqual(r3.siguiente.terminada, true);

  // No acepta orden 4 (> total)
  await assert.rejects(practica.responderTarea(pool, u.est1, tareaId, 4, "1"), /terminó|no válido/i);
  count = (await pool.query(`select count(*)::int as n from respuesta where tarea_id = $1`, [tareaId])).rows[0].n;
  assert.strictEqual(count, 3);
});

test("cada habilidad tiene explicación de estudiante distinta a la guía docente", async () => {
  for (const s of Object.keys(motor.SKILLS) as motor.SkillId[]) {
    const estExp = EXPLICACION_ESTUDIANTE[s];
    assert.ok(estExp && estExp.trim().length > 15, `Falta explicación para ${s}`);
    assert.notStrictEqual(estExp, motor.SKILLS[s].ensenar);
  }
  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "F4", 2);
  const p1 = await practica.preguntaDeTarea(db, u.est1, tareaId);
  assert.strictEqual("apoyo" in p1, false);
  const r = await practica.responderTarea(db, u.est1, tareaId, 1, "999");
  assert.strictEqual(r.explicacion, EXPLICACION_ESTUDIANTE.F4);
  assert.notStrictEqual(r.explicacion, motor.SKILLS.F4.ensenar);
  assert.strictEqual(r.apoyo?.tipo, "barras_distinto");

  const semF4 = Number((await db.query(`select semilla from tarea where id = $1`, [tareaId])).rows[0].semilla);
  const itemF4_2 = motor.crearItem("F4", (semF4 + 7919) >>> 0);
  const r2 = await practica.responderTarea(db, u.est1, tareaId, 2, motor.texto(itemF4_2.respuesta));
  assert.strictEqual(r2.apoyo, null);
});

test("estrellasDe cuenta solo aciertos en respuesta y equivocarse no resta", async () => {
  const antes = await practica.estrellasDe(db, u.est1, estListo);
  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "N1", 3);
  const semilla = Number((await db.query(`select semilla from tarea where id = $1`, [tareaId])).rows[0].semilla);

  // Equivocarse no suma ni resta
  await practica.responderTarea(db, u.est1, tareaId, 1, "999999");
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes);

  // Acertar suma exactamente 1
  const item2 = motor.crearItem("N1", (semilla + 7919) >>> 0);
  await practica.responderTarea(db, u.est1, tareaId, 2, motor.texto(item2.respuesta));
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes + 1);

  // Equivocarse después tampoco resta
  await practica.responderTarea(db, u.est1, tareaId, 3, "999999");
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes + 1);

  // Quien puede ver al estudiante lee sus estrellas; otros reciben SinPermiso
  assert.strictEqual(await practica.estrellasDe(db, u.docA, estListo), antes + 1);
  await assert.rejects(practica.estrellasDe(db, u.est2, estListo), escuela.SinPermiso);
  await assert.rejects(practica.estrellasDe(db, u.docB, estListo), escuela.SinPermiso);
  await assert.rejects(practica.estrellasDe(db, { ...u.est1, debeCambiarClave: true }, estListo), escuela.SinPermiso);
});

test("práctica automática asigna tras diagnóstico y práctica, y la docente puede cambiarla o quitarla", async () => {
  await db.query(`delete from diagnostico where estudiante_id = $1`, [estListo]);
  await db.query(`delete from tarea where estudiante_id = $1`, [estListo]);

  // Terminar un diagnóstico con vacíos (respondiendo "No sé" hasta terminar)
  for (let i = 0; i < motor.MAXIMO; i++) {
    const p = await diagnostico.preguntaActual(db, u.est1, estListo);
    if (p.terminado) break;
    const res = await diagnostico.responderDiagnostico(db, u.est1, estListo, p.numero, null);
    if (res.terminado) break;
  }

  const ficha = await diagnostico.fichaDe(db, u.docA, estListo);
  assert.ok(ficha.diagnostico && ficha.diagnostico.terminado);
  assert.ok(ficha.diagnostico.resumen.empezar.length > 0);

  // 1) Se asignó automáticamente la primera habilidad por reforzar
  let tareas = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareas.length, 1);
  const t1 = tareas[0];
  assert.strictEqual(t1.automatica, true);
  assert.strictEqual(t1.resueltos, 0);
  assert.strictEqual(t1.habilidad, ficha.diagnostico.resumen.empezar[0]);

  // Permisos para cambiar o quitar
  const otroTema = (Object.keys(motor.SKILLS) as motor.SkillId[]).find((s) => s !== t1.habilidad)!;
  await assert.rejects(practica.cambiarTemaTarea(db, u.docB, t1.id, otroTema), escuela.SinPermiso);
  await assert.rejects(practica.cambiarTemaTarea(db, u.dir, t1.id, otroTema), escuela.SinPermiso);
  await assert.rejects(practica.cambiarTemaTarea(db, u.est1, t1.id, otroTema), escuela.SinPermiso);
  await assert.rejects(practica.cambiarTemaTarea(db, { ...u.docA, debeCambiarClave: true }, t1.id, otroTema), escuela.SinPermiso);
  await assert.rejects(practica.quitarTarea(db, u.docB, t1.id), escuela.SinPermiso);
  await assert.rejects(practica.quitarTarea(db, u.est1, t1.id), escuela.SinPermiso);

  // 2) La docente cambia el tema antes de que el estudiante empiece
  await practica.cambiarTemaTarea(db, u.docA, t1.id, otroTema);
  tareas = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareas[0].habilidad, otroTema);

  // 3) Al completar las 5 preguntas de t1, se asigna automáticamente la siguiente por reforzar
  const semilla1 = Number((await db.query(`select semilla from tarea where id = $1`, [t1.id])).rows[0].semilla);
  for (let i = 0; i < 5; i++) {
    const it = motor.crearItem(otroTema, (semilla1 + i * 7919) >>> 0);
    await practica.responderTarea(db, u.est1, t1.id, i + 1, motor.texto(it.respuesta));
  }

  // Una práctica terminada no se cambia ni se quita
  await assert.rejects(practica.cambiarTemaTarea(db, u.docA, t1.id, "N1"), /terminó/i);
  await assert.rejects(practica.quitarTarea(db, u.docA, t1.id), /terminó/i);

  tareas = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareas.length, 2);
  const t2 = tareas.find((t) => t.id !== t1.id)!;
  assert.strictEqual(t2.automatica, true);
  assert.strictEqual(t2.resueltos, 0);
  assert.notStrictEqual(t2.habilidad, otroTema);

  // 4) Si no tiene respuestas (0/5), se puede quitar; si ya tiene respuestas (1/5), ni cambiar ni quitar
  const tManual = await practica.asignarTarea(db, u.docA, estListo, "N1", 5);
  await practica.quitarTarea(db, u.docA, tManual);
  tareas = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareas.some((t) => t.id === tManual), false);

  const starsAntes = await practica.estrellasDe(db, u.est1, estListo);
  const sem2 = Number((await db.query(`select semilla from tarea where id = $1`, [t2.id])).rows[0].semilla);
  const it2 = motor.crearItem(t2.habilidad, sem2 >>> 0);
  await practica.responderTarea(db, u.est1, t2.id, 1, motor.texto(it2.respuesta));

  await assert.rejects(practica.cambiarTemaTarea(db, u.docA, t2.id, "N1"), /empezó/i);
  await assert.rejects(practica.quitarTarea(db, u.docA, t2.id), /ya tiene respuestas/i);
  tareas = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareas.some((t) => t.id === t2.id), true);
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), starsAntes + 1);
});
