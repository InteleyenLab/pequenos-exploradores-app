// Crea o actualiza el usuario de base de datos que usa la aplicación: solo lee y escribe datos.
// El usuario dueño queda únicamente para las migraciones.
//
//   node --env-file=<archivo del dueño> scripts/rol-app.ts <archivo de salida> [--nueva-clave]
//
// La dirección de conexión nueva se escribe en el archivo de salida y no se muestra.
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import pg from "pg";

const ROL = "app_exploradores";
const [salida, opcion] = process.argv.slice(2);
if (!salida || !/^\.env\./.test(salida)) throw new Error("Indica el archivo de salida (.env.algo), que git ignora.");

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  const { rows } = await db.query(`select current_user as dueno, current_database() as base`);
  const { dueno, base } = rows[0] as { dueno: string; base: string };
  if (dueno === ROL) throw new Error("Hay que ejecutarlo con el usuario dueño, no con el de la aplicación.");

  const existe = (await db.query(`select 1 from pg_roles where rolname = $1`, [ROL])).rowCount === 1;
  const ponerClave = !existe || opcion === "--nueva-clave";
  if (ponerClave) {
    const clave = `Aa1-${randomBytes(30).toString("base64url")}`;
    await db.query(`${existe ? "alter" : "create"} role ${ROL} login password ${db.escapeLiteral(clave)}`);
    const url = new URL(process.env.DATABASE_URL!);
    url.username = ROL;
    url.password = clave;
    writeFileSync(salida, `DATABASE_URL=${url.toString()}\n`);
  }

  await db.query(`
    grant connect on database ${db.escapeIdentifier(base)} to ${ROL};
    grant usage on schema public to ${ROL};
    grant select, insert, update, delete on all tables in schema public to ${ROL};
    grant usage, select on all sequences in schema public to ${ROL};
    alter default privileges in schema public grant select, insert, update, delete on tables to ${ROL};
    alter default privileges in schema public grant usage, select on sequences to ${ROL};
    -- La auditoría solo se agrega y se lee; las migraciones no son asunto de la aplicación
    revoke update, delete on auditoria from ${ROL};
    revoke all on migracion from ${ROL};
  `);

  console.log(`Permisos de ${ROL} al día.`);
  console.log(
    ponerClave
      ? `Dirección de conexión guardada en ${salida}.`
      : existsSync(salida)
        ? `La clave no cambió (${salida}).`
        : "El usuario ya existía y no está el archivo con su clave: repite con --nueva-clave.",
  );
} finally {
  await db.end();
}
