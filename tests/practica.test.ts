import assert from "node:assert";
import { after, before, test } from "node:test";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";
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
});
