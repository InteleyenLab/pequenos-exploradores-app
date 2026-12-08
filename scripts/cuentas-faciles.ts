// SOLO PARA LA ETAPA DE PRUEBAS, con datos inventados.
// Pone usuarios fáciles y la misma clave a las cuentas de prueba, deja a los estudiantes en blanco
// y comprueba que cada cuenta puede entrar.
//
//   node --env-file=.env.local scripts/cuentas-faciles.ts <clave> --borrar-avance
//
// Antes de que entre una persona real hay que cambiar todas las claves.
import { auth } from "../lib/auth.ts";
import { pool } from "../lib/db.ts";

// usuario actual (antes del punto) -> usuario fácil
const FACILES: Record<string, string> = {
  direccion: "direccion",
  coordinacion: "coordinacion",
  "docente.ana": "ana",
  "docente.luis": "luis",
  ana: "ana",
  luis: "luis",
  familiaprueba: "familia",
  familia: "familia",
  nico: "nico",
  lucia: "lucia",
  tomas: "tomas",
  camila: "camila",
};

const [clave, permiso] = process.argv.slice(2);
if (!clave || permiso !== "--borrar-avance") {
  console.log("Uso: scripts/cuentas-faciles.ts <clave> --borrar-avance   (borra el avance de los estudiantes de prueba)");
  process.exit(1);
}

const cifrada = await (await auth.$context).password.hash(clave);
const { rows } = await pool.query(`select id, username from "user"`);
const cuentas = rows.flatMap((c) => {
  const nuevo = FACILES[c.username] ?? FACILES[String(c.username).replace(/\.[a-z0-9]{3}$/, "")];
  return nuevo ? [{ id: c.id as string, antes: c.username as string, nuevo }] : [];
});
if (new Set(cuentas.map((c) => c.nuevo)).size !== cuentas.length) throw new Error("Hay dos cuentas que quedarían con el mismo usuario.");

const db = await pool.connect();
try {
  await db.query("begin");
  for (const c of cuentas) {
    await db.query(`update "user" set username = $2, "displayUsername" = $2, debe_cambiar_clave = false, banned = false where id = $1`, [c.id, c.nuevo]);
    await db.query(`update account set password = $2 where "userId" = $1 and "providerId" = 'credential'`, [c.id, cifrada]);
    await db.query(`delete from session where "userId" = $1`, [c.id]);
  }
  // En blanco: sin diagnóstico, prácticas (con sus respuestas), clases, logros ni color
  const estudiantes = (await db.query(`select id from estudiante where cuenta_id = any($1)`, [cuentas.map((c) => c.id)])).rows.map((e) => e.id);
  const tablas = (await db.query(
    `select table_name from information_schema.columns where table_schema = 'public' and column_name = 'estudiante_id' and table_name <> 'pago'`,
  )).rows.map((t) => t.table_name as string);
  for (const t of tablas) await db.query(`delete from ${db.escapeIdentifier(t)} where estudiante_id = any($1)`, [estudiantes]);
  await db.query(`update estudiante set color = null where id = any($1)`, [estudiantes]);
  // Quita el freno de "demasiados intentos" al entrar
  await db.query(`delete from "rateLimit"`);
  await db.query("commit");
} catch (e) {
  await db.query("rollback");
  throw e;
} finally {
  db.release();
}

console.log("\nComprobando que cada cuenta puede entrar:");
let fallas = 0;
for (const c of cuentas) {
  try {
    const r = await auth.api.signInUsername({ body: { username: c.nuevo, password: clave } });
    await pool.query(`delete from session where token = $1`, [r!.token]);
    console.log(`  ✓ ${c.nuevo}${c.antes !== c.nuevo ? `   (antes ${c.antes})` : ""}`);
  } catch {
    fallas++;
    console.log(`  ✗ ${c.nuevo}: NO pudo entrar`);
  }
}
console.log(fallas ? `\n${fallas} cuenta(s) con problema.` : `\nListo: ${cuentas.length} cuentas funcionando.`);
await pool.end();
