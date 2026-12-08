// Mensualidades: mes calendario en hora de Colombia, historial y uso del plan.
import type { Clase } from "./clases.ts";
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { diaEnColombia } from "./racha.ts";
import { PLANES, puede, type Plan } from "./reglas.ts";

export const mesActual = (ahora: Date = new Date()): string => diaEnColombia(ahora).slice(0, 7);

export function mesVecino(mes: string, n: number): string {
  const [a, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export const nombreMes = (mes: string): string =>
  new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${mes}-01T00:00:00Z`));

export type Pago = { estudiante_id: string; mes: string; confirmado_en: Date };

export async function historialDePagos(db: Db, u: Usuario | null): Promise<Pago[]> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "administrar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select estudiante_id, to_char(mes, 'YYYY-MM') as mes, confirmado_en from pago order by pago.mes desc`,
  );
  return rows as Pago[];
}

// Cuentan las clases dadas del mes y las canceladas que no se reponen.
export function usoDelMes(clases: Clase[], plan: Plan, mes: string = mesActual()): string {
  const cuentan = clases.filter(
    (c) => mesActual(c.inicia_en) === mes && (c.estado === "dada" || (c.estado === "cancelada" && c.se_repone === false)),
  );
  const { cupo, unidad } = PLANES[plan];
  const usado = unidad === "clases" ? cuentan.length : cuentan.reduce((n, c) => n + c.duracion_min, 0) / 60;
  return `${usado.toLocaleString("es-CO", { maximumFractionDigits: 2 })} de ${cupo} ${unidad}`;
}
