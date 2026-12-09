import assert from "node:assert";
import { after, before, test } from "node:test";
import { pool } from "../lib/db.ts";
import * as diagnostico from "../lib/diagnostico.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";
import { EXPLICACION_ESTUDIANTE, explicacionParaEstudiante } from "../lib/explicaciones.ts";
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
     values ('PracUno', 8, 'Guía Virtual', $1, $2, $3, now(), $2, 'v1-2027', now(), $4)
     returning id`,
    [u.est1.id, u.papa.id, u.docA.id, u.dir.id],
  );
  estListo = r.rows[0].id;
  await pool.query(`insert into pago (estudiante_id, mes) values ($1, date_trunc('month', now() at time zone 'America/Bogota'))`, [estListo]);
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
       values ('SinListo', 8, 'Guía Virtual', $1, $2, $3, null, null) returning id`,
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
  assert.deepStrictEqual(Object.keys(p).sort(), [
    "esRefuerzo",
    "formato",
    "intento",
    "nombre",
    "orden",
    "skill",
    "tareaId",
    "terminada",
    "texto",
    "total",
  ]);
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

  // Ejercicio 1: responder dos veces con el error típico
  const item1 = motor.crearItem("N3", semilla);
  const mal1 = motor.texto(item1.errores[0][0]);
  const r1a = await practica.responderTarea(pool, u.est1, tareaId, 1, mal1);
  assert.strictEqual(r1a.fase, "pista");
  assert.strictEqual(r1a.esperada, null);

  const r1 = await practica.responderTarea(pool, u.est1, tareaId, 1, mal1);
  assert.strictEqual(r1.fase, "solucion");
  assert.strictEqual(r1.correcta, false);
  assert.strictEqual(r1.esperada, motor.texto(item1.respuesta));
  assert.strictEqual(r1.causa, item1.errores[0][1]);
  assert.strictEqual(r1.terminada, false);
  assert.strictEqual(r1.aciertos, 0);
  assert.strictEqual(r1.siguiente.terminada, false);
  if (!r1.siguiente.terminada) assert.strictEqual(r1.siguiente.esRefuerzo, true);

  // Completar ejercicio parecido sin ayuda (con fallo) para poder pasar al orden 2
  const ref1 = await practica.responderTarea(pool, u.est1, tareaId, 1, "999999");
  assert.strictEqual(ref1.fase, "refuerzo");
  assert.strictEqual(ref1.correcta, false);
  assert.strictEqual(ref1.apoyo, null);

  // Reenviar orden 1 ya terminado no inserta ni cambia el resultado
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
    const estExp = explicacionParaEstudiante(s);
    assert.ok(estExp && estExp.trim().length > 15, `Falta explicación para ${s}`);
    assert.notStrictEqual(estExp, motor.SKILLS[s].ensenar);
  }
  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "F4", 2);
  const p1 = await practica.preguntaDeTarea(db, u.est1, tareaId);
  assert.strictEqual("apoyo" in p1, false);
  const rPista = await practica.responderTarea(db, u.est1, tareaId, 1, "999");
  assert.strictEqual(rPista.fase, "pista");
  assert.strictEqual(rPista.esperada, null);
  assert.strictEqual(rPista.explicacion, EXPLICACION_ESTUDIANTE.F4);
  assert.notStrictEqual(rPista.explicacion, motor.SKILLS.F4.ensenar);
  assert.strictEqual(rPista.apoyo?.tipo, "barras_distinto");
  if (rPista.apoyo?.tipo === "barras_distinto") assert.strictEqual(rPista.apoyo.revelar, false);

  const r = await practica.responderTarea(db, u.est1, tareaId, 1, "999");
  assert.strictEqual(r.fase, "solucion");
  assert.strictEqual(r.apoyo?.tipo, "barras_distinto");
  if (r.apoyo?.tipo === "barras_distinto") assert.strictEqual(r.apoyo.revelar, true);
  await practica.responderTarea(db, u.est1, tareaId, 1, "1");

  const semF4 = Number((await db.query(`select semilla from tarea where id = $1`, [tareaId])).rows[0].semilla);
  const itemF4_2 = motor.crearItem("F4", (semF4 + 7919) >>> 0);
  const r2 = await practica.responderTarea(db, u.est1, tareaId, 2, motor.texto(itemF4_2.respuesta));
  assert.strictEqual(r2.apoyo, null);
});

test("estrellasDe cuenta solo aciertos en respuesta y equivocarse no resta", async () => {
  const antes = await practica.estrellasDe(db, u.est1, estListo);
  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "N1", 3);
  const semilla = Number((await db.query(`select semilla from tarea where id = $1`, [tareaId])).rows[0].semilla);

  // Equivocarse dos veces + refuerzo erróneo no suma ni resta
  await practica.responderTarea(db, u.est1, tareaId, 1, "999999");
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes);
  await practica.responderTarea(db, u.est1, tareaId, 1, "999999");
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes);
  await practica.responderTarea(db, u.est1, tareaId, 1, "999999");
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes);

  // Acertar suma exactamente 1
  const item2 = motor.crearItem("N1", (semilla + 7919) >>> 0);
  await practica.responderTarea(db, u.est1, tareaId, 2, motor.texto(item2.respuesta));
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes + 1);

  // Equivocarse después tampoco resta
  await practica.responderTarea(db, u.est1, tareaId, 3, "999999");
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), antes + 1);

  // Quien puede ver al estudiante lee sus estrellas y racha; otros reciben SinPermiso
  assert.strictEqual(await practica.estrellasDe(db, u.docA, estListo), antes + 1);
  assert.ok((await practica.rachaDe(db, u.est1, estListo)) >= 1);
  await assert.rejects(practica.estrellasDe(db, u.est2, estListo), escuela.SinPermiso);
  await assert.rejects(practica.rachaDe(db, u.est2, estListo), escuela.SinPermiso);
  await assert.rejects(practica.rachaDe(db, u.docB, estListo), escuela.SinPermiso);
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

test("escalera ante el error: pista sin respuesta al primer fallo, solución al segundo y refuerzo sin ayuda", async () => {
  await db.query(`delete from tarea where estudiante_id = $1`, [estListo]);
  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "F4", 2);
  let tareasAntes = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareasAntes[0].iniciada, false);
  const semilla = Number((await db.query(`select semilla from tarea where id = $1`, [tareaId])).rows[0].semilla);

  // 1) Primer fallo en ejercicio 1: entrega pista y oculta la respuesta
  const it1 = motor.crearItem("F4", semilla);
  const falla1 = await practica.responderTarea(db, u.est1, tareaId, 1, "1/99");
  assert.strictEqual(falla1.fase, "pista");
  assert.strictEqual(falla1.esperada, null);
  assert.ok(falla1.pista && falla1.pista.length > 10);
  assert.strictEqual(falla1.pasos.length, 0);
  assert.strictEqual(falla1.terminada, false);
  const pTrasFallo1 = await practica.preguntaDeTarea(db, u.est1, tareaId);
  assert.strictEqual(pTrasFallo1.terminada, false);
  if (!pTrasFallo1.terminada) {
    assert.strictEqual(pTrasFallo1.orden, 1);
    assert.strictEqual(pTrasFallo1.intento, 2);
  }
  const respCount1 = (await db.query(`select count(*)::int as n from respuesta where tarea_id = $1`, [tareaId])).rows[0].n;
  assert.strictEqual(respCount1, 0);
  tareasAntes = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareasAntes[0].resueltos, 0);
  assert.strictEqual(tareasAntes[0].iniciada, true);
  await assert.rejects(practica.cambiarTemaTarea(db, u.docA, tareaId, "N1"), /empezó/i);
  await assert.rejects(practica.quitarTarea(db, u.docA, tareaId), /ya tiene respuestas/i);

  // 2) Se recupera en el segundo intento: guarda intentos = 2 y con_ayuda = true, avanza sin refuerzo
  const acierto2 = await practica.responderTarea(db, u.est1, tareaId, 1, motor.texto(it1.respuesta));
  assert.strictEqual(acierto2.fase, "acierto");
  const filaResp1 = (await db.query(`select correcta, intentos, con_ayuda from respuesta where tarea_id = $1 and orden = 1`, [tareaId])).rows[0];
  assert.strictEqual(filaResp1.correcta, true);
  assert.strictEqual(filaResp1.intentos, 2);
  assert.strictEqual(filaResp1.con_ayuda, true);
  assert.strictEqual(acierto2.siguiente.terminada, false);
  if (!acierto2.siguiente.terminada) {
    assert.strictEqual(acierto2.siguiente.orden, 2);
    assert.strictEqual(acierto2.siguiente.esRefuerzo, false);
  }

  // 3) En ejercicio 2 (el último): falla dos veces -> solución paso a paso y refuerzo sin ayuda; aún no asigna automática
  const it2 = motor.crearItem("F4", (semilla + 7919) >>> 0);
  const f2a = await practica.responderTarea(db, u.est1, tareaId, 2, "1/99");
  assert.strictEqual(f2a.fase, "pista");
  assert.strictEqual(f2a.esperada, null);

  const f2b = await practica.responderTarea(db, u.est1, tareaId, 2, "1/99");
  assert.strictEqual(f2b.fase, "solucion");
  assert.strictEqual(f2b.esperada, motor.texto(it2.respuesta));
  assert.ok(f2b.pasos.length >= 2);
  assert.strictEqual(f2b.terminada, false);
  assert.strictEqual(f2b.siguiente.terminada, false);
  if (!f2b.siguiente.terminada) {
    assert.strictEqual(f2b.siguiente.esRefuerzo, true);
    assert.notStrictEqual(f2b.siguiente.texto, it2.texto);
  }

  // Sigue pendiente de refuerzo aunque ya existan 2 filas en respuesta
  let tareasAhora = await practica.tareasDe(db, u.est1, estListo);
  assert.strictEqual(tareasAhora.length, 1);
  assert.strictEqual(tareasAhora[0].pendiente, true);

  // 4) Al responder bien el ejercicio parecido sin ayuda, guarda el resultado, suma estrella, aparece en ficha y no cuenta doble
  const starsAntesRef = await practica.estrellasDe(db, u.est1, estListo);
  assert.ok(!f2b.siguiente.terminada && f2b.siguiente.esRefuerzo);
  const [pA, pB] = f2b.siguiente.texto.split(" + ");
  const frA = motor.leer(pA)!, frB = motor.leer(pB)!;
  const respRef = motor.texto(motor.F(frA.n * frB.d + frB.n * frA.d, frA.d * frB.d)!);

  const ref = await practica.responderTarea(db, u.est1, tareaId, 2, respRef);
  assert.strictEqual(ref.fase, "refuerzo");
  assert.strictEqual(ref.correcta, true);
  assert.strictEqual(ref.apoyo, null);
  assert.strictEqual(ref.terminada, true);
  assert.strictEqual(ref.siguiente.terminada, true);
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), starsAntesRef + 1);

  // Reenviar orden 2 tras completar refuerzo no suma doble ni cambia la fila
  const repRef = await practica.responderTarea(db, u.est1, tareaId, 2, "1/99");
  assert.strictEqual(repRef.fase, "refuerzo");
  assert.strictEqual(repRef.correcta, true);
  assert.strictEqual(await practica.estrellasDe(db, u.est1, estListo), starsAntesRef + 1);

  tareasAhora = await practica.tareasDe(db, u.docA, estListo);
  assert.strictEqual(tareasAhora.length, 2);
  const tF4 = tareasAhora.find((t) => t.id === tareaId)!;
  assert.strictEqual(tF4.aciertos, 2);
  assert.strictEqual(tF4.fallos[0].refuerzo?.correcta, true);
  assert.strictEqual(tF4.fallos[0].refuerzo?.dada, respRef);
  const auto = tareasAhora.find((t) => t.id !== tareaId)!;
  assert.strictEqual(auto.automatica, true);

  // 5) Si falla también el refuerzo sin ayuda, no suma estrella y la ficha muestra el fallo del refuerzo
  const tareaPool = await practica.asignarTarea(pool, u.docA, estListo, "N1", 1);
  const semPool = Number((await pool.query(`select semilla from tarea where id = $1`, [tareaPool])).rows[0].semilla);
  const itPool = motor.crearItem("N1", semPool);
  await practica.responderTarea(pool, u.est1, tareaPool, 1, "999999");
  const solPool = await practica.responderTarea(pool, u.est1, tareaPool, 1, "999999");
  assert.ok(!solPool.siguiente.terminada && solPool.siguiente.esRefuerzo);
  const starsAntesPool = await practica.estrellasDe(pool, u.est1, estListo);
  const [refC1, refC2] = await Promise.all([
    practica.responderTarea(pool, u.est1, tareaPool, 1, "999999"),
    practica.responderTarea(pool, u.est1, tareaPool, 1, "888888"),
  ]);
  assert.strictEqual(refC1.fase, "refuerzo");
  assert.strictEqual(refC2.fase, "refuerzo");
  assert.strictEqual(refC1.correcta, false);
  assert.strictEqual(await practica.estrellasDe(pool, u.est1, estListo), starsAntesPool);
  const resumenPool = (await practica.tareasDe(pool, u.docA, estListo)).find((t) => t.id === tareaPool)!;
  assert.strictEqual(resumenPool.aciertos, 0);
  assert.strictEqual(resumenPool.fallos[0].esperada, motor.texto(itPool.respuesta));
  assert.strictEqual(resumenPool.fallos[0].refuerzo?.correcta, false);
});

test("el calentamiento no adelanta ningún enunciado calificado y desaparece al empezar", async () => {
  const tareaId = await practica.asignarTarea(db, u.docA, estListo, "SUM1");
  await assert.rejects(practica.calentamientoDeTarea(db, u.est2, tareaId), escuela.SinPermiso);
  const c = await practica.calentamientoDeTarea(db, u.est1, tareaId);
  assert.ok(c && c.ejemplo.pasos.length >= 2);
  const semilla = Number((await db.query(`select semilla from tarea where id = $1`, [tareaId])).rows[0].semilla);
  const calificados = [0, 1, 2, 3, 4].map((k) => motor.crearItem("SUM1", (semilla + k * 7919) >>> 0).texto);
  for (const t of [c.ejemplo.texto, ...c.parejas.map((p) => p.reto)]) assert.ok(!calificados.includes(t), t);
  assert.strictEqual(new Set(c.parejas.map((p) => p.resultado)).size, c.parejas.length);
  await practica.responderTarea(db, u.est1, tareaId, 1, "999");
  assert.strictEqual(await practica.calentamientoDeTarea(db, u.est1, tareaId), null);
});

test("el juego se calcula de lo guardado y el mapa no deja practicar temas de grados superiores", async () => {
  const antes = await practica.juegoDe(db, u.est1, estListo);
  assert.ok(antes.temas.length > 0 && antes.logros.length === 8);
  const grado = (await db.query(`select grado from estudiante where id = $1`, [estListo])).rows[0].grado as number;
  const propio = antes.temas.find((t) => t.grado === grado)!;
  const id = await practica.practicarTema(db, u.est1, propio.skill);
  assert.strictEqual(await practica.practicarTema(db, u.est1, propio.skill), id, "reutiliza la práctica abierta");
  const largo = (await db.query(`select total from tarea where id = $1`, [id])).rows[0].total;
  assert.strictEqual(largo, [5, 5, 5, 6, 6, 8, 8, 8, 8, 10, 10][grado - 1], "el largo de la práctica depende de la etapa");
  // Todo el pensum está abierto: el curso propio, los anteriores y los que siguen
  if (grado < 11) assert.ok(await practica.practicarTema(db, u.est1, "SUC11"));
  await assert.rejects(practica.practicarTema(db, u.est1, "NO_EXISTE"), escuela.SinPermiso);
  const curso = await practica.cursoDe(db, u.est1, estListo);
  assert.strictEqual(curso.grado, curso.gradoPropio);
  assert.ok(curso.temas.length >= 5 && curso.temas.every((t) => t.grado === curso.grado));
  const otro = await practica.cursoDe(db, u.est1, estListo, curso.gradoPropio === 1 ? 2 : 1);
  assert.notStrictEqual(otro.grado, curso.gradoPropio);
  assert.strictEqual((await practica.cursoDe(db, u.est1, estListo, 99)).grado, curso.gradoPropio, "un grado inválido vuelve al propio");
  await assert.rejects(practica.cursoDe(db, u.est2, estListo), escuela.SinPermiso);
  // Mi camino: 11 niveles, 142 paradas, solo se abren los niveles ganados y hay una sola parada que toca
  const camino = await practica.caminoDe(db, u.est1, estListo);
  assert.strictEqual(camino.niveles.length, 11);
  assert.strictEqual(camino.total, 142);
  assert.strictEqual(camino.explorador, false);
  assert.ok(camino.niveles.every((n) => n.abierto), "con docente todos los niveles están abiertos");
  assert.strictEqual(camino.niveles.flatMap((n) => n.paradas).filter((p) => p.siguiente).length, 1);
  // Plan Explorador: se abren los niveles ganados y el curso propio; lo demás queda cerrado, también en el servidor
  await db.query(`update estudiante set plan = 'Explorador' where id = $1`, [estListo]);
  try {
    const exp = await practica.caminoDe(db, u.est1, estListo);
    assert.strictEqual(exp.explorador, true);
    assert.ok(exp.niveles.every((n) => n.abierto === (n.grado <= exp.actual)));
    assert.ok(exp.niveles.filter((n) => !n.abierto).every((n) => n.paradas.every((p) => !p.abierta)));
    const cerrado = exp.niveles.find((n) => !n.abierto && n.grado > exp.gradoPropio)!; // lo de grados anteriores al propio puede ser la base de su curso, por eso sigue abierto
    await assert.rejects(practica.practicarTema(db, u.est1, cerrado.paradas[0].skill), escuela.SinPermiso);
    const abierto = exp.niveles.find((n) => n.abierto)!;
    assert.ok(await practica.practicarTema(db, u.est1, abierto.paradas[0].skill));
    const propio = await practica.cursoDe(db, u.est1, estListo, cerrado.grado);
    assert.strictEqual(propio.grado, propio.gradoPropio, "un grado cerrado vuelve al propio");
    assert.ok(propio.abiertos && !propio.abiertos.includes(cerrado.grado));
    const av = await practica.avanceDeNiveles(db, u.papa, estListo);
    assert.ok(av.total === 142 && av.actual >= 1 && av.superados >= 0);
  } finally {
    await db.query(`update estudiante set plan = 'Guía Virtual' where id = $1`, [estListo]);
  }
  await assert.rejects(practica.caminoDe(db, u.est2, estListo), escuela.SinPermiso);
  await assert.rejects(practica.practicarTema(db, u.docA, propio.skill), escuela.SinPermiso);
  await assert.rejects(practica.juegoDe(db, u.est2, estListo), escuela.SinPermiso);
});

test("la ruta de repaso y la explicación con IA: solo el estudiante, sin datos personales y con tope diario", async () => {
  const ruta = await practica.rutaDe(db, u.est1, "E3");
  assert.strictEqual(ruta.meta.skill, "E3");
  assert.ok([...ruta.faltan, ruta.meta].some((e) => e.skill === ruta.paso));
  await assert.rejects(practica.rutaDe(db, u.docA, "E3"), escuela.SinPermiso);
  await assert.rejects(practica.explicarConIA(db, u.papa, "E3"), escuela.SinPermiso);

  const antes = { a: process.env.DEEPSEEK_API_KEY, b: process.env.DEEP };
  delete process.env.DEEPSEEK_API_KEY;
  process.env.DEEP = "clave-de-prueba";
  const enviados: string[] = [];
  const falso = (async (_: unknown, init?: RequestInit) => {
    enviados.push(String(init?.body));
    return Response.json({ choices: [{ message: { content: JSON.stringify({ explicacion: "Piensa en una balanza.", falta: "N1" }) } }] });
  }) as typeof fetch;
  try {
    // Sin el "sí" del acudiente no sale nada hacia la IA
    assert.strictEqual(await practica.iaPara(db, u.est1.id), false);
    assert.ok("aviso" in (await practica.explicarConIA(db, u.est1, "E3", falso)));
    assert.strictEqual(enviados.length, 0);
    await escuela.permitirIA(db, u.papa, estListo, true);
    assert.strictEqual(await practica.iaPara(db, u.est1.id), true);
    const r = await practica.explicarConIA(db, u.est1, "E3", falso);
    assert.ok("explicacion" in r && r.falta?.skill === "N1");
    for (const secreto of ["PracUno", "P est1", u.est1.id, estListo]) assert.ok(!enviados[0].includes(secreto), secreto);
    for (let i = 1; i < practica.TOPE_IA_DIARIO; i++) await practica.explicarConIA(db, u.est1, "E3", falso);
    assert.ok("aviso" in (await practica.explicarConIA(db, u.est1, "E3", falso)));
    assert.strictEqual(enviados.length, practica.TOPE_IA_DIARIO);
  } finally {
    if (antes.a) process.env.DEEPSEEK_API_KEY = antes.a;
    if (antes.b) process.env.DEEP = antes.b;
    else delete process.env.DEEP;
  }
});

test("la ayuda dentro del reto: habla de lo que respondió, no suelta la respuesta y sin IA muestra uno parecido", async () => {
  assert.ok(practica.diceLaRespuesta("Entonces la respuesta es 12.", "12"));
  assert.ok(practica.diceLaRespuesta("3 + 4 = 7", "7"));
  assert.ok(!practica.diceLaRespuesta("Es 125 veces más fácil", "12"));
  assert.ok(!practica.diceLaRespuesta("Piensa en 7 arepas, ¿cuántas faltan?", "7"));

  const id = await practica.practicarTema(db, u.est1, "E3");
  const p = await practica.preguntaDeTarea(db, u.est1, id);
  assert.ok(!p.terminada);
  await assert.rejects(practica.ayudaEnReto(db, u.docA, id, "pista"), escuela.SinPermiso);
  const sinIA = await practica.ayudaEnReto(db, u.est1, id, "parecido");
  assert.ok("ejemplo" in sinIA && sinIA.ejemplo && sinIA.ejemplo.pasos.length > 0 && !sinIA.deIA);

  if (!p.esRefuerzo && p.intento === 1) await practica.responderTarea(db, u.est1, id, p.orden, "98765");
  await db.query(`delete from auditoria where usuario_id = $1 and accion = 'ia'`, [u.est1.id]);
  const antes = process.env.DEEP;
  process.env.DEEP = "clave-de-prueba";
  let enviado = "";
  const falso = (async (_: unknown, init?: RequestInit) => {
    enviado = String(init?.body);
    return Response.json({ choices: [{ message: { content: JSON.stringify({ texto: "¡Uy! Ibas bien. ¿Qué harías primero?" }) } }] });
  }) as typeof fetch;
  try {
    await escuela.permitirIA(db, u.papa, estListo, false);
    const negada = await practica.ayudaEnReto(db, u.est1, id, "pista", falso);
    assert.ok("deIA" in negada && !negada.deIA);
    assert.strictEqual(enviado, "", "con un No, nada sale");
    await escuela.permitirIA(db, u.papa, estListo, true);
    const r = await practica.ayudaEnReto(db, u.est1, id, "pista", falso);
    assert.ok("deIA" in r && r.deIA);
    assert.ok(enviado.includes("98765"), "lleva el número que respondió");
    for (const secreto of ["PracUno", "P est1", u.est1.id, estListo, id]) assert.ok(!enviado.includes(secreto), secreto);
  } finally {
    if (antes) process.env.DEEP = antes;
    else delete process.env.DEEP;
  }
});

test("cada estudiante cambia solo su color y solo a los de la lista", async () => {
  await escuela.cambiarColor(db, u.est1, "morado");
  assert.strictEqual(await escuela.colorDe(db, { id: estListo }), "morado");
  await assert.rejects(escuela.cambiarColor(db, u.est1, "fucsia"), escuela.SinPermiso);
  await assert.rejects(escuela.cambiarColor(db, u.docA, "azul"), escuela.SinPermiso);
  await escuela.cambiarColor(db, u.est1, "");
  assert.strictEqual(await escuela.colorDe(db, { id: estListo }), null);
});
