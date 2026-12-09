import assert from "node:assert";
import { after, before, test } from "node:test";
import * as buzon from "../lib/buzon.ts";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";

const u: Record<string, Usuario> = {};
const creadas: string[] = [];
const IP = "test-buzon-ip";
const ok: buzon.DatosContacto = { nombre: "Ana de Prueba", contacto: "300 123 4567", grado: buzon.GRADOS_CONTACTO[0], materia: "Matemáticas", interes: buzon.INTERESES_CONTACTO[0], mensaje: "Hola", acepta: true };

before(async () => {
  for (const [k, rol] of [["dir", "direccion"], ["doc", "docente"], ["est", "estudiante"]] as const) {
    const c = await escuela.crearCuenta(rol, `Bz ${k}`);
    creadas.push(c.id);
    u[k] = { id: c.id, rol, roles: [rol], name: `Bz ${k}`, debeCambiarClave: false };
  }
  await pool.query(`delete from mensaje_contacto where nombre like '%de Prueba%'`);
});

after(async () => {
  await pool.query(`delete from mensaje_contacto where nombre like '%de Prueba%'`);
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

test("el contacto acepta un celular o un correo y rechaza lo demás", () => {
  for (const bueno of ["300 123 4567", "+57 300 123 4567", "3001234567", "ana@correo.com"]) assert.ok(buzon.contactoValido(bueno), bueno);
  for (const malo of ["", "hola", "123", "ana@", "abc@def", "12345678901234567890"]) assert.ok(!buzon.contactoValido(malo), malo);
});

test("un mensaje válido llega al buzón y solo la dirección lo ve", async () => {
  await buzon.recibirMensaje(pool, ok, IP);
  const { mensajes, nuevos } = await buzon.buzon(pool, u.dir);
  const m = mensajes.find((x) => x.nombre === ok.nombre);
  assert.ok(m && m.estado === "nuevo" && nuevos >= 1);
  assert.strictEqual(m.contacto, ok.contacto);
  for (const quien of [null, u.doc, u.est]) await assert.rejects(buzon.buzon(pool, quien), escuela.SinPermiso);

  await buzon.marcarMensaje(pool, u.dir, m.id, true);
  assert.strictEqual((await buzon.buzon(pool, u.dir)).mensajes.find((x) => x.id === m.id)!.estado, "atendido");
  await buzon.marcarMensaje(pool, u.dir, m.id, false);
  assert.strictEqual((await buzon.buzon(pool, u.dir)).mensajes.find((x) => x.id === m.id)!.estado, "nuevo");
  await assert.rejects(buzon.marcarMensaje(pool, u.doc, m.id, true), escuela.SinPermiso);
});

test("se rechazan datos malos, sin consentimiento y opciones inventadas", async () => {
  await assert.rejects(buzon.recibirMensaje(pool, { ...ok, nombre: "A" }, IP), buzon.ContactoInvalido);
  await assert.rejects(buzon.recibirMensaje(pool, { ...ok, contacto: "hola" }, IP), /celular o un correo/);
  await assert.rejects(buzon.recibirMensaje(pool, { ...ok, acepta: false }, IP), /Acepta/);
  await assert.rejects(buzon.recibirMensaje(pool, { ...ok, grado: "inventado" }, IP), /opciones/);
  await assert.rejects(buzon.recibirMensaje(pool, { ...ok, mensaje: "x".repeat(601) }, IP), /largo/);
});

test("la casilla oculta descarta el mensaje sin guardarlo y hay un tope por hora", async () => {
  const antes = (await pool.query(`select count(*)::int as n from mensaje_contacto`)).rows[0].n;
  assert.strictEqual(await buzon.recibirMensaje(pool, { ...ok, nombre: "Bot de Prueba", trampa: "http://spam" }, "otra-ip"), "ok");
  assert.strictEqual((await pool.query(`select count(*)::int as n from mensaje_contacto`)).rows[0].n, antes);

  const IP2 = "ip-del-tope";
  for (let i = 0; i < 5; i++) await buzon.recibirMensaje(pool, { ...ok, nombre: `Tope ${i} de Prueba` }, IP2);
  await assert.rejects(buzon.recibirMensaje(pool, { ...ok, nombre: "Sexto de Prueba" }, IP2), /varios mensajes/);
});
