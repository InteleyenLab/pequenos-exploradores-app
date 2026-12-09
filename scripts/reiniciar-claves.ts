// Pone la misma clave a todas las cuentas que existen (para pruebas) y deja de exigir el cambio.
//   node --env-file=.env.local scripts/reiniciar-claves.ts <clave>
import { auth } from "../lib/auth.ts";
import { pool } from "../lib/db.ts";

const clave = process.argv[2];
if (!clave || clave.length < 8) throw new Error("Indica la clave (mínimo 8 caracteres).");
const ctx = await auth.$context;
const hash = await ctx.password.hash(clave);
const { rows } = await pool.query(`select id, username from "user"`);
for (const u of rows) {
  await ctx.internalAdapter.updatePassword(u.id, hash);
  await pool.query(`update "user" set debe_cambiar_clave = false where id = $1`, [u.id]);
  await pool.query(`delete from session where "userId" = $1`, [u.id]);
  console.log("clave al día:", u.username);
}
await pool.end();
