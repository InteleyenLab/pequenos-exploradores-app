// Clases: agenda, registro y avance para la familia. La nota interna es solo del equipo de la escuela.
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { SKILLS, type SkillId } from "./motor.ts";
import { anotar } from "./privacidad.ts";
import { puede, puedeEmpezar } from "./reglas.ts";

// Error con un texto que sí se le puede mostrar a la persona.
export class DatoInvalido extends Error {}

export type Clase = {
  id: string;
  inicia_en: Date;
  tema: string;
  enlace: string | null;
  estado: "programada" | "dada" | "cancelada";
  mensaje_familia?: string; // equipo y acudiente
  nota_interna?: string; // solo equipo
};

const ZONA = "America/Bogota";
export const fechaLarga = (d: Date): string =>
  new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(d);

// Colombia no cambia de hora: siempre UTC-5.
export function fechaColombia(fecha: string, hora: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
    throw new DatoInvalido("Escribe la fecha y la hora de la clase.");
  }
  const d = new Date(`${fecha}T${hora}:00-05:00`);
  // Rechaza fechas que no existen, como 31 de febrero
  if (Number.isNaN(d.getTime()) || new Date(d.getTime() - 5 * 3600_000).toISOString().slice(0, 10) !== fecha) {
    throw new DatoInvalido("Esa fecha no existe.");
  }
  return d;
}

export function enlaceSeguro(texto: string): string | null {
  const t = texto.trim();
  if (!t) return null;
  let url: URL;
  try {
    url = new URL(t);
  } catch {
    throw new DatoInvalido("El enlace de la videollamada no es válido.");
  }
  if (url.protocol !== "https:" || t.length > 300) throw new DatoInvalido("El enlace debe empezar por https://");
  return url.href;
}

function limpio(texto: string, maximo: number, obligatorio?: string): string {
  const t = texto.trim();
  if (obligatorio && !t) throw new DatoInvalido(obligatorio);
  if (t.length > maximo) throw new DatoInvalido(`El texto es muy largo (máximo ${maximo} letras).`);
  return t;
}

// Solo el docente asignado, y solo cuando el estudiante ya puede empezar.
async function miEstudiante(db: Db, u: Usuario | null, estudianteId: string) {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ensenar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select id, alias, autorizado_en, pagado_en, docente_id from estudiante where id = $1 and docente_id = $2`,
    [estudianteId, u.id],
  );
  const e = rows[0] as { id: string; alias: string; autorizado_en: Date | null; pagado_en: Date | null; docente_id: string | null } | undefined;
  if (!e || !puedeEmpezar(e)) throw new SinPermiso();
  return { ...e, usuarioId: u.id };
}

export async function programarClase(
  db: Db,
  u: Usuario | null,
  d: { estudianteId: string; fecha: string; hora: string; tema: string; enlace: string },
): Promise<string> {
  const e = await miEstudiante(db, u, d.estudianteId);
  const inicia = fechaColombia(d.fecha, d.hora);
  if (inicia.getTime() < Date.now()) throw new DatoInvalido("Para programar, elige una fecha y hora que no hayan pasado.");
  const tema = limpio(d.tema, 120, "Escribe el tema de la clase.");
  const { rows } = await db.query(
    `insert into clase (estudiante_id, docente_id, inicia_en, tema, enlace) values ($1, $2, $3, $4, $5) returning id`,
    [e.id, e.usuarioId, inicia, tema, enlaceSeguro(d.enlace)],
  );
  await anotar(db, e.usuarioId, "programar_clase", `estudiante:${e.id}`);
  return rows[0].id as string;
}

// Registra una clase ya dada. Con claseId completa una que estaba en la agenda.
export async function registrarClase(
  db: Db,
  u: Usuario | null,
  d: { estudianteId: string; claseId?: string; fecha?: string; hora?: string; tema: string; notaInterna: string; mensajeFamilia: string },
): Promise<string> {
  const e = await miEstudiante(db, u, d.estudianteId);
  const tema = limpio(d.tema, 120, "Escribe el tema de la clase.");
  const nota = limpio(d.notaInterna, 2000);
  const mensaje = limpio(d.mensajeFamilia, 1000);
  let id: string;
  if (d.claseId) {
    const r = await db.query(
      `update clase set estado = 'dada', tema = $3, nota_interna = $4, mensaje_familia = $5
        where id = $1 and estudiante_id = $2 and estado = 'programada' returning id`,
      [d.claseId, e.id, tema, nota, mensaje],
    );
    if (!r.rows[0]) throw new DatoInvalido("Esa clase ya no está pendiente.");
    id = r.rows[0].id as string;
  } else {
    const inicia = fechaColombia(d.fecha ?? "", d.hora ?? "");
    if (inicia.getTime() > Date.now() + 3600_000) throw new DatoInvalido("Esa clase todavía no ha pasado: prográmala en la agenda.");
    const r = await db.query(
      `insert into clase (estudiante_id, docente_id, inicia_en, tema, estado, nota_interna, mensaje_familia)
       values ($1, $2, $3, $4, 'dada', $5, $6) returning id`,
      [e.id, e.usuarioId, inicia, tema, nota, mensaje],
    );
    id = r.rows[0].id as string;
  }
  await anotar(db, e.usuarioId, "registrar_clase", `estudiante:${e.id}`);
  return id;
}

export async function cancelarClase(db: Db, u: Usuario | null, estudianteId: string, claseId: string): Promise<void> {
  const e = await miEstudiante(db, u, estudianteId);
  const r = await db.query(
    `update clase set estado = 'cancelada' where id = $1 and estudiante_id = $2 and estado = 'programada'`,
    [claseId, e.id],
  );
  if (r.rowCount !== 1) throw new DatoInvalido("Esa clase ya no está pendiente.");
  await anotar(db, e.usuarioId, "cancelar_clase", `estudiante:${e.id}`);
}

export async function clasesDe(db: Db, u: Usuario | null, estudianteId: string): Promise<Clase[]> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ver_estudiantes")) throw new SinPermiso();
  const veTodos = u.roles.includes("direccion") || u.roles.includes("coordinacion");
  const permiso = await db.query(
    `select 1 from estudiante where id = $1 ${veTodos ? "" : "and (docente_id = $2 or acudiente_id = $2 or cuenta_id = $2)"}`,
    veTodos ? [estudianteId] : [estudianteId, u.id],
  );
  if (!permiso.rows[0]) throw new SinPermiso();

  // Lo que no corresponde al rol ni siquiera se pide a la base
  const equipo = puede(u.roles, "ver_ficha");
  const familia = u.roles.includes("acudiente");
  const columnas = [
    "id, inicia_en, tema, enlace, estado",
    equipo || familia ? "mensaje_familia" : "",
    equipo ? "nota_interna" : "",
  ].filter(Boolean).join(", ");
  const { rows } = await db.query(`select ${columnas} from clase where estudiante_id = $1 order by inicia_en desc limit 100`, [estudianteId]);
  return rows as Clase[];
}

// Próximas clases (incluye la que empezó hace menos de dos horas), de la más cercana a la más lejana.
export const proximas = (clases: Clase[], ahora = Date.now()): Clase[] =>
  clases.filter((c) => c.estado === "programada" && c.inicia_en.getTime() > ahora - 2 * 3600_000).reverse();

// Texto sugerido para la familia. La docente lo revisa y lo envía ella; nada sale solo.
export async function resumenSemanal(db: Db, u: Usuario | null, estudianteId: string): Promise<string> {
  const e = await miEstudiante(db, u, estudianteId);
  const clases = await clasesDe(db, u, e.id);
  const desde = Date.now() - 7 * 86400_000;
  const dadas = clases.filter((c) => c.estado === "dada" && c.inicia_en.getTime() >= desde).reverse();
  const practica = await db.query(
    `select count(*)::int as hechos,
            count(*) filter (where r.correcta or r.refuerzo_correcta is true)::int as bien,
            coalesce(array_agg(distinct t.habilidad), '{}') as temas
       from respuesta r join tarea t on t.id = r.tarea_id
      where t.estudiante_id = $1 and r.respondida_en >= $2`,
    [e.id, new Date(desde)],
  );
  const { hechos, bien, temas } = practica.rows[0] as { hechos: number; bien: number; temas: SkillId[] };
  const siguiente = proximas(clases)[0];

  const lineas = [`Hola. Este es el resumen de la semana de ${e.alias}:`, ""];
  lineas.push(dadas.length ? `• Clases: ${dadas.length} (${dadas.map((c) => c.tema).join(", ")}).` : "• Esta semana no registramos clases.");
  lineas.push(
    hechos
      ? `• Practicó ${hechos} ${hechos === 1 ? "ejercicio" : "ejercicios"} y ganó ${bien} ${bien === 1 ? "estrella" : "estrellas"}.`
      : "• Esta semana no hubo práctica en la plataforma.",
  );
  if (temas.length) lineas.push(`• Estamos reforzando: ${temas.map((t) => SKILLS[t]?.nombre ?? t).join(", ")}.`);
  // la hora ya termina en punto ("p. m.")
  if (siguiente) lineas.push(`• Próxima clase: ${fechaLarga(siguiente.inicia_en)}`);
  for (const c of dadas) if (c.mensaje_familia) lineas.push("", c.mensaje_familia);
  lineas.push("", "Escuela Pequeños Exploradores");
  return lineas.join("\n");
}

export type FilaTablero = {
  id: string;
  alias: string;
  grado: number;
  docente: string | null;
  ultima_clase: Date | null;
  proxima_clase: Date | null;
  practicas_pendientes: number;
};

export const SIN_CLASE_DIAS = 14;
export const sinClaseReciente = (f: FilaTablero, ahora = Date.now()): boolean =>
  !f.ultima_clase || f.ultima_clase.getTime() < ahora - SIN_CLASE_DIAS * 86400_000;

export async function tablero(db: Db, u: Usuario | null): Promise<FilaTablero[]> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ver_tablero")) throw new SinPermiso();
  const { rows } = await db.query(
    `select e.id, e.alias, e.grado, d.name as docente,
            (select max(c.inicia_en) from clase c where c.estudiante_id = e.id and c.estado = 'dada') as ultima_clase,
            (select min(c.inicia_en) from clase c where c.estudiante_id = e.id and c.estado = 'programada' and c.inicia_en > now()) as proxima_clase,
            (select count(*)::int from tarea t
              where t.estudiante_id = e.id
                and ((select count(*) from respuesta r where r.tarea_id = t.id) < t.total
                     or exists (select 1 from intento_practica i where i.tarea_id = t.id and i.refuerzo_pendiente))) as practicas_pendientes
       from estudiante e
       left join "user" d on d.id = e.docente_id
      where e.autorizado_en is not null and e.pagado_en is not null
      order by d.name nulls first, e.alias`,
  );
  return rows as FilaTablero[];
}
