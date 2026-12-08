// Crea las tablas y, si no hay usuarios, cuentas de prueba con nombres inventados.
import { writeFileSync } from "node:fs";
import { getMigrations } from "better-auth/db/migration";
import { auth } from "../lib/auth.ts";
import { pool } from "../lib/db.ts";
import { asignarDocente, crearCuenta, inscribir, type Credencial, type Usuario } from "../lib/escuela.ts";

const { runMigrations } = await getMigrations(auth.options);
await runMigrations();

await pool.query(`
  create table if not exists estudiante (
    id text primary key default gen_random_uuid()::text,
    alias text not null check (length(alias) between 1 and 30),
    grado int not null check (grado between 1 and 11),
    plan text not null check (plan in ('Inicial','Intermedio','Avanzado')),
    cuenta_id text not null unique references "user"(id) on delete cascade,
    acudiente_id text not null references "user"(id),
    docente_id text references "user"(id) on delete set null,
    autorizado_en timestamptz,
    autorizado_por text references "user"(id),
    autorizacion_version text,
    pagado_en timestamptz,
    pagado_por text references "user"(id),
    creado_en timestamptz not null default now()
  )`);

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

  const yo: Usuario = { id: direccionId, rol: "direccion", name: "Dirección" };
  for (const [alias, grado, adulto, plan] of [["Sofi", 8, "Mamá de Sofi", "Intermedio"], ["Mateo", 4, "Papá de Mateo", "Inicial"]] as const) {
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
