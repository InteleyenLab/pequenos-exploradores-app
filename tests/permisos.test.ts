// Usa la base de pruebas. Todo lo que cambia queda dentro de una transacción que se deshace.
import assert from "node:assert";
import { after, before, test } from "node:test";
import { auth } from "../lib/auth.ts";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";

let db: import("pg").PoolClient;
const u: Record<string, Usuario> = {};
const creadas: string[] = [];
let alfa: string; // estudiante de prueba

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `T ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, name: `T ${clave}` };
  return c;
}

let credencialAcudiente: escuela.Credencial;

before(async () => {
  await persona("dir", "direccion");
  await persona("coord", "coordinacion");
  await persona("docA", "docente");
  await persona("docB", "docente");
  credencialAcudiente = (await persona("papaA", "acudiente")).credencial;
  await persona("papaB", "acudiente");
  await persona("hijo", "estudiante");
  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id) values ('Alfa', 8, 'Inicial', $1, $2) returning id`,
    [u.hijo.id, u.papaA.id],
  );
  alfa = r.rows[0].id;
  db = await pool.connect();
  await db.query("begin");
});

after(async () => {
  await db.query("rollback");
  db.release();
  await pool.query(`delete from estudiante where id = $1`, [alfa]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

const ve = async (quien: Usuario) => (await escuela.listarEstudiantes(db, quien)).some((e) => e.id === alfa);
const negado = (p: Promise<unknown>) => assert.rejects(p, escuela.SinPermiso);

test("cada quien ve solo lo suyo", async () => {
  for (const si of ["dir", "coord", "papaA", "hijo"]) assert.ok(await ve(u[si]), si);
  for (const no of ["docA", "docB", "papaB"]) assert.ok(!(await ve(u[no])), no);
  await negado(escuela.listarEstudiantes(db, null));
});

test("solo Dirección administra", async () => {
  for (const quien of [u.coord, u.docA, u.papaA, u.hijo, null]) {
    await negado(escuela.marcarPago(db, quien, alfa, true));
    await negado(escuela.cambiarPlan(db, quien, alfa, "Avanzado"));
    await negado(escuela.asignarDocente(db, quien, alfa, u.docA.id));
    await negado(escuela.inscribir(db, quien, { alias: "X", grado: 6, plan: "Inicial", acudiente: "Y" }));
    await negado(escuela.crearDocente(quien, "X"));
    await negado(escuela.nuevaClavePara(db, quien, u.papaA.id));
  }
});

test("solo su acudiente autoriza", async () => {
  await negado(escuela.autorizar(db, u.papaB, alfa));
  await negado(escuela.autorizar(db, u.dir, alfa));
  await escuela.autorizar(db, u.papaA, alfa);
  const [e] = await escuela.listarEstudiantes(db, u.papaA);
  assert.ok(e.autorizado_en);
});

test("no se asigna como docente a quien no lo es", async () => {
  await negado(escuela.asignarDocente(db, u.dir, alfa, u.papaB.id));
  await escuela.asignarDocente(db, u.dir, alfa, u.docA.id);
  assert.ok(await ve(u.docA));
  assert.ok(!(await ve(u.docB)));
});

test("nadie puede registrarse ni cambiarse el rol", async () => {
  await assert.rejects(auth.api.signUpEmail({ body: { name: "x", email: "x@example.com", password: "12345678abc" } }));
  const entrada = await auth.api.signInUsername({
    body: { username: credencialAcudiente.usuario, password: credencialAcudiente.clave },
    returnHeaders: true,
  });
  const headers = new Headers({ cookie: entrada.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ") });
  await assert.rejects(auth.api.updateUser({ headers, body: { rol: "direccion" } as never }));
  await assert.rejects(auth.api.createUser({ headers, body: { name: "x", email: "y@example.com", password: "12345678abc" } }));
  const { rows } = await pool.query(`select rol from "user" where id = $1`, [u.papaA.id]);
  assert.strictEqual(rows[0].rol, "acudiente");
});

test("solo Dirección lista las cuentas", async () => {
  for (const quien of [u.coord, u.docA, u.papaA, u.hijo, null]) {
    await negado(escuela.listarCuentas(db, quien));
  }
  const cuentas = await escuela.listarCuentas(db, u.dir);
  for (const id of [u.coord.id, u.docA.id, u.papaA.id, u.hijo.id]) {
    assert.ok(cuentas.some((c) => c.id === id), id);
  }
  assert.ok(!cuentas.some((c) => c.rol === "direccion"));
});

test("nadie puede cambiar su nombre ni su usuario desde update-user", async () => {
  const entrada = await auth.api.signInUsername({
    body: { username: credencialAcudiente.usuario, password: credencialAcudiente.clave },
    returnHeaders: true,
  });
  const cookie = entrada.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const headers = new Headers({ cookie });
  await assert.rejects(auth.api.updateUser({ headers, body: { name: "Otro Nombre" } }));
  await assert.rejects(auth.api.updateUser({ headers, body: { username: "otro.usuario" } as never }));
  const res = await auth.handler(
    new Request("http://127.0.0.1:3100/api/auth/update-user", {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ name: "Hack", username: "hack.user" }),
    }),
  );
  assert.strictEqual(res.status, 403);
  const { rows } = await pool.query(`select name, username from "user" where id = $1`, [u.papaA.id]);
  assert.strictEqual(rows[0].name, "T papaA");
  assert.strictEqual(rows[0].username, credencialAcudiente.usuario);
});
