import { clasesValidas, nombreExplorador, pesos, precioDe, precioExplorador, puedeEmpezar } from "../lib/reglas.ts";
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
  u[clave] = { id: c.id, rol, roles: [rol], name: `T ${clave}`, debeCambiarClave: false };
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
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id) values ('Alfa', 8, 'Guía Virtual', $1, $2) returning id`,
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
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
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
    await negado(escuela.cambiarPlan(db, quien, alfa, "Explorador"));
    await negado(escuela.asignarDocente(db, quien, alfa, u.docA.id));
    await negado(escuela.inscribir(db, quien, { alias: "X", grado: 6, plan: "Guía Virtual", acudiente: "Y" }));
    await negado(escuela.crearDocente(db, quien, "X"));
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

test("clave inicial o regenerada obliga a cambiarla antes de actuar", async () => {
  const nueva = await escuela.crearCuenta("docente", "T Nueva");
  creadas.push(nueva.id);
  const inicial = await pool.query(`select debe_cambiar_clave from "user" where id = $1`, [nueva.id]);
  assert.strictEqual(inicial.rows[0].debe_cambiar_clave, true);

  const docPendiente: Usuario = { id: nueva.id, rol: "docente", roles: ["docente"], name: "T Nueva", debeCambiarClave: true };
  await negado(escuela.listarEstudiantes(db, docPendiente));

  const dirPendiente: Usuario = { ...u.dir, debeCambiarClave: true };
  await negado(escuela.listarCuentas(db, dirPendiente));
  await negado(escuela.cambiarPlan(db, dirPendiente, alfa, "Explorador"));
  await negado(escuela.asignarDocente(db, dirPendiente, alfa, u.docA.id));
  await negado(escuela.marcarPago(db, dirPendiente, alfa, true));
  await negado(escuela.inscribir(db, dirPendiente, { alias: "X", grado: 6, plan: "Guía Virtual", acudiente: "Y" }));
  await negado(escuela.crearDocente(db, dirPendiente, "X"));
  await negado(escuela.nuevaClavePara(db, dirPendiente, nueva.id));

  const acPendiente: Usuario = { ...u.papaA, debeCambiarClave: true };
  await negado(escuela.autorizar(db, acPendiente, alfa));

  const entrada = await auth.api.signInUsername({
    body: { username: nueva.credencial.usuario, password: nueva.credencial.clave },
    returnHeaders: true,
  });
  const headers = new Headers({ cookie: entrada.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ") });
  const sesionAntes = await auth.api.getSession({ headers });
  assert.strictEqual((sesionAntes?.user as { debe_cambiar_clave?: unknown } | undefined)?.debe_cambiar_clave, true);

  await assert.rejects(escuela.cambiarMiClave(pool, docPendiente, headers, "clave-mala", "nueva1234"));
  await assert.rejects(escuela.cambiarMiClave(pool, docPendiente, headers, nueva.credencial.clave, nueva.credencial.clave));
  await assert.rejects(escuela.cambiarMiClave(pool, docPendiente, headers, nueva.credencial.clave, "corta"));

  await escuela.cambiarMiClave(pool, docPendiente, headers, nueva.credencial.clave, "clave-nueva-99");
  const despues = await pool.query(`select debe_cambiar_clave from "user" where id = $1`, [nueva.id]);
  assert.strictEqual(despues.rows[0].debe_cambiar_clave, false);
  const sesionDespues = await auth.api.getSession({ headers });
  assert.strictEqual((sesionDespues?.user as { debe_cambiar_clave?: unknown } | undefined)?.debe_cambiar_clave, false);

  await escuela.nuevaClavePara(pool, u.dir, nueva.id);
  const regen = await pool.query(`select debe_cambiar_clave from "user" where id = $1`, [nueva.id]);
  assert.strictEqual(regen.rows[0].debe_cambiar_clave, true);
  assert.strictEqual(await auth.api.getSession({ headers }), null);
});

test("cambiar la clave cierra las demás sesiones y mantiene la actual", async () => {
  const cuenta = await escuela.crearCuenta("docente", "T Sesiones");
  creadas.push(cuenta.id);
  const docente: Usuario = { id: cuenta.id, rol: "docente", roles: ["docente"], name: "T Sesiones", debeCambiarClave: true };

  const s1 = await auth.api.signInUsername({
    body: { username: cuenta.credencial.usuario, password: cuenta.credencial.clave },
    returnHeaders: true,
  });
  const s2 = await auth.api.signInUsername({
    body: { username: cuenta.credencial.usuario, password: cuenta.credencial.clave },
    returnHeaders: true,
  });
  const headers1 = new Headers({ cookie: s1.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ") });
  const headers2 = new Headers({ cookie: s2.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ") });

  assert.ok(await auth.api.getSession({ headers: headers1 }));
  assert.ok(await auth.api.getSession({ headers: headers2 }));

  await escuela.cambiarMiClave(pool, docente, headers1, cuenta.credencial.clave, "clave-segura-2026");

  const actual = await auth.api.getSession({ headers: headers1 });
  assert.ok(actual);
  assert.strictEqual((actual.user as { debe_cambiar_clave?: unknown }).debe_cambiar_clave, false);
  assert.strictEqual(await auth.api.getSession({ headers: headers2 }), null);
});

test("Dirección también puede actuar como Docente sin dos cuentas", async () => {
  const duena = await escuela.crearCuenta("direccion", "T Dueña");
  creadas.push(duena.id);
  const duenaU: Usuario = { id: duena.id, rol: "direccion", roles: ["direccion"], name: "T Dueña", debeCambiarClave: false };

  await negado(escuela.asignarDocente(db, u.dir, alfa, duena.id));
  await negado(escuela.listarEstudiantes(db, duenaU, "docente"));

  for (const quien of [u.coord, u.docA, u.papaA, u.hijo, null]) {
    await negado(escuela.activarRolDocente(db, quien, true));
  }

  await escuela.activarRolDocente(db, duenaU, true);
  const duenaDoble: Usuario = { ...duenaU, roles: ["direccion", "docente"] };

  const docentes = await escuela.listarPorRol(db, duenaDoble, "docente");
  assert.ok(docentes.some((d) => d.id === duena.id));

  await escuela.asignarDocente(db, duenaDoble, alfa, duena.id);
  const comoDir = await escuela.listarEstudiantes(db, duenaDoble, "direccion");
  const comoDoc = await escuela.listarEstudiantes(db, duenaDoble, "docente");
  assert.ok(comoDir.some((e) => e.id === alfa));
  assert.ok(comoDoc.some((e) => e.id === alfa));

  // Otro estudiante sin asignar a ella no aparece en su vista docente
  const otroHijo = await escuela.crearCuenta("estudiante", "T Beta");
  creadas.push(otroHijo.id);
  const beta = (
    await db.query(
      `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id) values ('Beta', 7, 'Guía Virtual', $1, $2) returning id`,
      [otroHijo.id, u.papaB.id],
    )
  ).rows[0].id;
  const dirBeta = await escuela.listarEstudiantes(db, duenaDoble, "direccion");
  const docBeta = await escuela.listarEstudiantes(db, duenaDoble, "docente");
  assert.ok(dirBeta.some((e) => e.id === beta));
  assert.ok(!docBeta.some((e) => e.id === beta));

  await negado(escuela.listarEstudiantes(db, u.docA, "direccion"));
  const duenaPendiente: Usuario = { ...duenaDoble, debeCambiarClave: true };
  await negado(escuela.listarEstudiantes(db, duenaPendiente, "docente"));
});

test("las acciones importantes dejan registro en auditoria", async () => {
  await escuela.cambiarPlan(db, u.dir, alfa, "Guía Virtual");
  await escuela.asignarDocente(db, u.dir, alfa, u.docA.id);
  await escuela.marcarPago(db, u.dir, alfa, true);

  const credInscripcion = await escuela.inscribir(db, u.dir, { alias: "AudEst", grado: 6, plan: "Guía Virtual", acudienteId: u.papaA.id });
  const credDocente = await escuela.crearDocente(db, u.dir, "AudDoc");
  const audCuenta = await escuela.crearCuenta("docente", "AudClave");
  creadas.push(audCuenta.id);
  for (const c of [...credInscripcion, credDocente]) {
    const r = await pool.query(`select id from "user" where username = $1`, [c.usuario]);
    if (r.rows[0]) creadas.push(r.rows[0].id);
  }

  const audEst = (await db.query(`select id from estudiante where alias = 'AudEst'`)).rows[0].id as string;
  await escuela.autorizar(db, u.papaA, audEst);
  const regen = await escuela.nuevaClavePara(db, u.dir, u.docB.id);

  const s = await auth.api.signInUsername({
    body: { username: audCuenta.credencial.usuario, password: audCuenta.credencial.clave },
    returnHeaders: true,
  });
  const headers = new Headers({ cookie: s.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ") });
  await escuela.cambiarMiClave(
    db,
    { id: audCuenta.id, rol: "docente", roles: ["docente"], name: "AudClave", debeCambiarClave: true },
    headers,
    audCuenta.credencial.clave,
    "clave-auditoria-2026",
  );

  // Acción rechazada no debe dejar fila
  await negado(escuela.marcarPago(db, u.docA, alfa, false));

  const { rows } = await db.query(
    `select usuario_id, accion, objeto, creado_en from auditoria where usuario_id = any($1) order by creado_en`,
    [[u.dir.id, u.papaA.id, audCuenta.id, u.docA.id]],
  );
  const esperadas: [string, string][] = [
    [u.dir.id, "plan"],
    [u.dir.id, "docente"],
    [u.dir.id, "pago"],
    [u.papaA.id, "autorizar"],
    [u.dir.id, "inscribir"],
    [u.dir.id, "crear_docente"],
    [u.dir.id, "clave_nueva"],
    [audCuenta.id, "clave_propia"],
  ];
  for (const [uid, acc] of esperadas) {
    const fila = rows.find((r) => r.usuario_id === uid && r.accion === acc);
    assert.ok(fila, `Falta auditoria para ${acc}`);
    assert.ok(fila.objeto && typeof fila.objeto === "string");
    assert.ok(fila.creado_en instanceof Date);
    assert.ok(!fila.objeto.includes(regen.clave) && !fila.objeto.includes("clave-auditoria-2026"));
  }
  assert.ok(!rows.some((r) => r.usuario_id === u.docA.id));
});

test("no se desactiva el rol docente mientras tenga estudiantes asignados", async () => {
  const duena = await escuela.crearCuenta("direccion", "T Reasignar");
  creadas.push(duena.id);
  const duenaU: Usuario = { id: duena.id, rol: "direccion", roles: ["direccion"], name: "T Reasignar", debeCambiarClave: false };
  await escuela.activarRolDocente(db, duenaU, true);
  const duenaDoble: Usuario = { ...duenaU, roles: ["direccion", "docente"] };
  await escuela.asignarDocente(db, duenaDoble, alfa, duena.id);

  await assert.rejects(escuela.activarRolDocente(db, duenaDoble, false), /reasigna/i);
  const antes = await db.query(`select tambien_docente from "user" where id = $1`, [duena.id]);
  assert.strictEqual(antes.rows[0].tambien_docente, true);

  await escuela.asignarDocente(db, duenaDoble, alfa, u.docA.id);
  await escuela.activarRolDocente(db, duenaDoble, false);
  const despues = await db.query(`select tambien_docente from "user" where id = $1`, [duena.id]);
  assert.strictEqual(despues.rows[0].tambien_docente, false);
});

test("el plan Explorador no necesita docente para empezar; Guía Virtual sí", () => {
  const listo = { autorizado_en: new Date(), pagado_en: new Date(), docente_id: null };
  assert.strictEqual(puedeEmpezar({ ...listo, plan: "Explorador" }), true);
  assert.strictEqual(puedeEmpezar({ ...listo, plan: "Guía Virtual" }), false);
  assert.strictEqual(puedeEmpezar({ ...listo, pagado_en: null, plan: "Explorador" }), false);
});

test("el precio sube con cada clase adicional y parte de 4", () => {
  assert.strictEqual(precioDe("Explorador", 4), 20_000);
  assert.strictEqual(precioDe("Explorador en Familia"), 32_000);
  assert.deepStrictEqual([1, 2, 3, 4, 9, 0].map(precioExplorador), [20_000, 32_000, 42_000, 50_000, 50_000, 20_000]);
  assert.strictEqual(nombreExplorador(1), "Plan Explorador");
  assert.strictEqual(nombreExplorador(3), "Plan Explorador para 3 estudiantes");
  assert.strictEqual(precioDe("Guía Virtual"), 149_000);
  assert.strictEqual(precioDe("Guía Virtual", 6), 219_000);
  assert.strictEqual(precioDe("Guía en Casa", 5), 309_000);
  assert.strictEqual(pesos(1_209_000), "$1.209.000");
  assert.ok(!clasesValidas(3) && clasesValidas(4) && !clasesValidas(21) && !clasesValidas(4.5));
});

test("solo Dirección cambia las clases al mes y nunca menos de 4", async () => {
  const [e] = (await db.query(`select id from estudiante limit 1`)).rows;
  await negado(escuela.cambiarClases(db, u.papaA, e.id, 8));
  await assert.rejects(escuela.cambiarClases(db, u.dir, e.id, 3), /entre 4 y 20/);
  await escuela.cambiarClases(db, u.dir, e.id, 8);
  assert.strictEqual((await db.query(`select clases_mes from estudiante where id = $1`, [e.id])).rows[0].clases_mes, 8);
});

test("la IA es un permiso aparte: solo su acudiente lo da, lo quita y empieza en no", async () => {
  const ia = async () => (await db.query(`select ia_autorizada from estudiante where id = $1`, [alfa])).rows[0].ia_autorizada;
  await db.query(`update estudiante set autorizado_en = null, autorizacion_version = null, ia_autorizada = false where id = $1`, [alfa]);
  await assert.rejects(escuela.permitirIA(db, u.papaA, alfa, true), escuela.SinPermiso); // sin autorizar los datos
  await escuela.autorizar(db, u.papaA, alfa);
  assert.strictEqual(await ia(), false);
  for (const otro of [u.papaB, u.dir, u.docA, u.hijo]) await assert.rejects(escuela.permitirIA(db, otro, alfa, true), escuela.SinPermiso);
  await escuela.permitirIA(db, u.papaA, alfa, true);
  assert.strictEqual(await ia(), true);
  await escuela.retirarAutorizacion(db, u.papaA, alfa);
  assert.strictEqual(await ia(), false);
});

test("solo dirección crea cuentas de coordinación", async () => {
  for (const otro of [u.coord, u.docA, u.papaA, u.hijo, null]) await assert.rejects(escuela.crearCoordinacion(db, otro, "T Otra"), escuela.SinPermiso);
  const c = await escuela.crearCoordinacion(db, u.dir, "T Coordina");
  const fila = (await pool.query(`select id, rol, debe_cambiar_clave from "user" where username = $1`, [c.usuario])).rows[0];
  creadas.push(fila.id);
  assert.deepStrictEqual([fila.rol, fila.debe_cambiar_clave], ["coordinacion", true]);
});

test("entrar: 10 intentos por minuto desde la misma conexión y el 11 espera", async () => {
  const ip = `203.0.113.${1 + Math.floor(Math.random() * 250)}`;
  const intentar = () => auth.handler(new Request(`${process.env.BETTER_AUTH_URL ?? "http://localhost:3100"}/api/auth/sign-in/username`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: process.env.BETTER_AUTH_URL ?? "http://localhost:3100", "x-real-ip": ip },
    body: JSON.stringify({ username: "no.existe", password: "clave-que-no-es" }),
  }));
  await pool.query(`delete from "rateLimit" where key like $1`, [`${ip}%`]);
  try {
    for (let i = 1; i <= 10; i++) assert.notStrictEqual((await intentar()).status, 429, `intento ${i}`);
    assert.strictEqual((await intentar()).status, 429);
  } finally {
    await pool.query(`delete from "rateLimit" where key like $1`, [`${ip}%`]);
  }
});

test("En Familia: máximo 4 hijos y el pago de uno cubre a todos", async () => {
  const plan = "Explorador en Familia";
  const acudiente = u.papaB.id;
  const hijos: string[] = [];
  for (const apodo of ["T Her1", "T Her2", "T Her3", "T Her4"]) {
    const cuentas = await escuela.inscribir(db, u.dir, { alias: apodo, grado: 6, plan, acudienteId: acudiente });
    const fila = (await pool.query(`select id from "user" where username = $1`, [cuentas[0].usuario])).rows[0];
    creadas.push(fila.id);
    hijos.push((await db.query(`select id from estudiante where cuenta_id = $1`, [fila.id])).rows[0].id);
  }
  await assert.rejects(escuela.inscribir(db, u.dir, { alias: "T Her5", grado: 6, plan, acudienteId: acudiente }), /máximo 4/);
  const pagados = async () => (await db.query(`select count(*)::int as n from pago where estudiante_id = any($1)`, [hijos])).rows[0].n;
  await escuela.marcarPago(db, u.dir, hijos[0], true);
  assert.strictEqual(await pagados(), 4);
  await escuela.marcarPago(db, u.dir, hijos[1], false);
  assert.strictEqual(await pagados(), 0);
  await db.query(`delete from estudiante where id = any($1)`, [hijos]);
});
