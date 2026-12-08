// Aplica las migraciones y, si no hay usuarios, crea cuentas de prueba con nombres inventados.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { getMigrations } from "better-auth/db/migration";
import { auth } from "../lib/auth.ts";
import { pool } from "../lib/db.ts";
import { asignarDocente, crearCuenta, inscribir, type Credencial, type Usuario } from "../lib/escuela.ts";

const ba = await getMigrations(auth.options);
const pendientesBa = ba.toBeCreated.length + ba.toBeAdded.length + ba.toBeAddedIndexes.length;
if (pendientesBa > 0) {
  await ba.runMigrations();
  console.log(`Better Auth: aplicadas ${pendientesBa} operaciones.`);
} else {
  console.log("Better Auth: sin cambios.");
}

await pool.query(`
  create table if not exists migracion (
    nombre text primary key,
    aplicada_en timestamptz not null default now()
  )`);

const carpeta = new URL("./migraciones/", import.meta.url);
const archivos = readdirSync(carpeta).filter((n) => n.endsWith(".sql")).sort();
const ya = new Set((await pool.query(`select nombre from migracion`)).rows.map((r) => r.nombre as string));
const nuevas = archivos.filter((n) => !ya.has(n));

for (const nombre of nuevas) {
  const sql = readFileSync(new URL(nombre, carpeta), "utf8");
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query(sql);
    await client.query(`insert into migracion (nombre) values ($1)`, [nombre]);
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
console.log(nuevas.length ? `Aplicadas ${nuevas.length} migraciones: ${nuevas.join(", ")}` : "Migraciones: sin cambios.");

const { rows } = await pool.query(`select count(*)::int as n from "user"`);
if (rows[0].n === 0) {
  const cuentas: (Credencial & { rol: string })[] = [];
  const crear = async (rol: Parameters<typeof crearCuenta>[0], nombre: string, usuario: string) => {
    const c = await crearCuenta(rol, nombre, usuario);
    cuentas.push({ rol, ...c.credencial });
    return c.id;
  };
  const direccionId = await crear("direccion", "Dirección", "direccion");
  await crear("coordinacion", "Coordinación", "coordinacion");
  const anaId = await crear("docente", "Ana", "docente.ana");
  await crear("docente", "Luis", "docente.luis");

  const yo: Usuario = { id: direccionId, rol: "direccion", roles: ["direccion"], name: "Dirección", debeCambiarClave: false };
  for (const [alias, grado, adulto, plan] of [["Sofi", 8, "Mamá de Sofi", "Guía Virtual"], ["Mateo", 4, "Papá de Mateo", "Explorador"]] as const) {
    const creadas = await inscribir(pool, yo, { alias, grado, plan, acudiente: adulto });
    cuentas.push({ rol: "acudiente", ...creadas[0] }, { rol: "estudiante", ...creadas[1] });
  }
  const sofi = await pool.query(`select id from estudiante where alias = 'Sofi'`);
  await asignarDocente(pool, yo, sofi.rows[0].id, anaId);

  writeFileSync(
    "cuentas-prueba.local.txt",
    "Cuentas de prueba (datos inventados). No compartir ni usar en producción.\n\n" +
      cuentas.map((c) => `${c.rol.padEnd(13)} ${c.nombre.padEnd(15)} usuario: ${c.usuario.padEnd(24)} clave: ${c.clave}`).join("\n") + "\n",
  );
  console.log(`Creadas ${cuentas.length} cuentas de prueba. Claves en cuentas-prueba.local.txt`);
} else {
  console.log(`La base ya tiene ${rows[0].n} cuentas; no se crean más.`);
}
await pool.end();
