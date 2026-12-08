// Clases: agenda, registro y avance para la familia. La nota interna es solo del equipo de la escuela.
import { SinPermiso, type Db, type Usuario } from "./escuela.ts";
import { SKILLS, type SkillId } from "./motor.ts";
import { anotar } from "./privacidad.ts";
import { AUTORIZACION, PLANES, puede, puedeEmpezar, sqlAutorizado, type Plan } from "./reglas.ts";

// Error con un texto que sí se le puede mostrar a la persona.
export class DatoInvalido extends Error {}

export type Clase = {
  id: string;
  inicia_en: Date;
  tema: string;
  enlace: string | null;
  tiene_enlace: boolean;
  estado: "programada" | "dada" | "cancelada";
  se_repone: boolean | null; // solo en las canceladas
  duracion_min: number;
  mensaje_familia?: string; // equipo y acudiente
  nota_interna?: string; // solo equipo
};

export const VENTANA_ENTRADA_MIN = 10;
const VENTANA_SALIDA_MS = 2 * 3600_000;

export function puedeEntrarAClase(c: Pick<Clase, "estado" | "inicia_en">, ahora = Date.now()): boolean {
  if (c.estado !== "programada") return false;
  const inicio = c.inicia_en.getTime();
  return ahora >= inicio - VENTANA_ENTRADA_MIN * 60_000 && ahora < inicio + VENTANA_SALIDA_MS;
}

// Milisegundos hasta el próximo cambio de visibilidad del botón "Entrar a la clase" (sin filtrar enlaces).
export function proximoCambioEntradaMs(
  clases: Pick<Clase, "estado" | "inicia_en" | "tiene_enlace">[],
  ahora = Date.now(),
): number | null {
  let menor: number | null = null;
  for (const c of clases) {
    if (c.estado !== "programada") continue;
    const abre = c.inicia_en.getTime() - VENTANA_ENTRADA_MIN * 60_000;
    const cierra = c.inicia_en.getTime() + VENTANA_SALIDA_MS;
    if (ahora >= cierra) continue;
    const falta = c.tiene_enlace
      ? Math.max(1000, (ahora < abre ? abre : cierra) - ahora)
      : ahora >= abre
        ? 60_000
        : Math.max(1000, abre - ahora);
    if (menor === null || falta < menor) menor = falta;
  }
  return menor;
}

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
  if (t.length > 300) throw new DatoInvalido("El enlace de Google Meet es muy largo.");
  let url: URL;
  try {
    url = new URL(t);
  } catch {
    throw new DatoInvalido("Usa un enlace válido de Google Meet (https://meet.google.com/...).");
  }
  const ruta = url.pathname.replace(/\/+$/, "");
  if (
    url.protocol !== "https:" ||
    url.hostname !== "meet.google.com" ||
    url.port !== "" ||
    url.username !== "" ||
    url.password !== "" ||
    !/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(ruta)
  ) {
    throw new DatoInvalido("Solo se aceptan enlaces de Google Meet (https://meet.google.com/...).");
  }
  if (/^\/new(\/|$)/i.test(ruta)) {
    throw new DatoInvalido("No uses meet.google.com/new porque crea una sala distinta para cada persona. Pega el enlace de la sala.");
  }
  return url.href;
}

function limpio(texto: string, maximo: number, obligatorio?: string): string {
  const t = texto.trim();
  if (obligatorio && !t) throw new DatoInvalido(obligatorio);
  if (t.length > maximo) throw new DatoInvalido(`El texto es muy largo (máximo ${maximo} letras).`);
  return t;
}

// Solo el docente asignado. Con sinPago puede cerrar lo ya agendado aunque haya vencido la mensualidad.
async function miEstudiante(db: Db, u: Usuario | null, estudianteId: string, sinPago = false) {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ensenar")) throw new SinPermiso();
  const { rows } = await db.query(
    `select id, alias, plan, ${sqlAutorizado()}, pago_vigente(id) as pagado_en, docente_id from estudiante where id = $1 and docente_id = $2`,
    [estudianteId, u.id],
  );
  const e = rows[0] as { id: string; alias: string; plan: Plan; autorizado_en: Date | null; pagado_en: Date | null; docente_id: string | null } | undefined;
  if (!e || !(sinPago ? e.autorizado_en : puedeEmpezar(e))) throw new SinPermiso();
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

export async function guardarEnlaceClase(
  db: Db,
  u: Usuario | null,
  d: { estudianteId: string; claseId: string; enlace: string },
): Promise<string | null> {
  const e = await miEstudiante(db, u, d.estudianteId, true);
  const enlace = enlaceSeguro(d.enlace);
  const r = await db.query(
    `update clase set enlace = $3
      where id = $1 and estudiante_id = $2 and estado = 'programada'`,
    [d.claseId, e.id, enlace],
  );
  if (r.rowCount !== 1) throw new DatoInvalido("Esa clase ya no está pendiente.");
  await anotar(db, e.usuarioId, "guardar_enlace_clase", `estudiante:${e.id}`);
  return enlace;
}

// Registra una clase ya dada. Con claseId completa una que estaba en la agenda.
export async function registrarClase(
  db: Db,
  u: Usuario | null,
  d: { estudianteId: string; claseId?: string; fecha?: string; hora?: string; tema: string; notaInterna: string; mensajeFamilia: string; duracion?: number },
): Promise<string> {
  const e = await miEstudiante(db, u, d.estudianteId, true);
  const duracion = d.duracion ?? 60;
  if (!Number.isInteger(duracion) || duracion < 15 || duracion > 240) throw new DatoInvalido("La duración debe estar entre 15 y 240 minutos.");
  const tema = limpio(d.tema, 120, "Escribe el tema de la clase.");
  const nota = limpio(d.notaInterna, 2000);
  const mensaje = limpio(d.mensajeFamilia, 1000);
  let id: string;
  if (d.claseId) {
    const r = await db.query(
      `update clase set estado = 'dada', tema = $3, nota_interna = $4, mensaje_familia = $5, duracion_min = $6
        where id = $1 and estudiante_id = $2 and estado = 'programada' returning id`,
      [d.claseId, e.id, tema, nota, mensaje, duracion],
    );
    if (!r.rows[0]) throw new DatoInvalido("Esa clase ya no está pendiente.");
    id = r.rows[0].id as string;
  } else {
    const inicia = fechaColombia(d.fecha ?? "", d.hora ?? "");
    if (inicia.getTime() > Date.now() + 3600_000) throw new DatoInvalido("Esa clase todavía no ha pasado: prográmala en la agenda.");
    const r = await db.query(
      `insert into clase (estudiante_id, docente_id, inicia_en, tema, estado, nota_interna, mensaje_familia, duracion_min)
       values ($1, $2, $3, $4, 'dada', $5, $6, $7) returning id`,
      [e.id, e.usuarioId, inicia, tema, nota, mensaje, duracion],
    );
    id = r.rows[0].id as string;
  }
  await anotar(db, e.usuarioId, "registrar_clase", `estudiante:${e.id}`);
  return id;
}

// Regla de cancelación decidida por la escuela (diciembre de 2026).
export const AVISO_HORAS = 12;
export const DIAS_PARA_REPONER = 30;
const REGLA_GENERAL = [
  "Avisa con mínimo 12 horas y reprogramamos sin costo, hasta 2 veces al mes.",
  "Con menos tiempo, o si no se conectan, la clase se cuenta como dada.",
  "Por enfermedad o calamidad la reponemos aunque el aviso sea tarde, una vez al mes.",
  "Esperamos 15 minutos y la clase termina a la hora prevista.",
  "Si la escuela cancela, siempre la reponemos sin costo.",
  "Las reposiciones se toman dentro de los 30 días siguientes.",
];
// El Plan Explorador no incluye clases.
export const reglaPara = (plan: Plan): string[] => (PLANES[plan].conDocente ? REGLA_GENERAL : []);

export const limiteDeAviso = (inicia: Date): Date => new Date(inicia.getTime() - AVISO_HORAS * 3600_000);

// previas: reposiciones que la familia ya usó ese mes
export function seRepone(d: {
  quien: "familia" | "escuela";
  aTiempo: boolean;
  salud: boolean;
  previas: { aTiempo: number; salud: number };
}): boolean {
  if (d.quien === "escuela") return true;
  if (d.aTiempo) return d.previas.aTiempo < 2;
  return d.salud && d.previas.salud < 1;
}

export async function cancelarClase(
  db: Db,
  u: Usuario | null,
  d: {
    estudianteId: string;
    claseId: string;
    quien: string;
    avisoFecha?: string;
    avisoHora?: string;
    salud?: boolean;
    decision?: string; // "reponer" o "contar": la docente tiene la última palabra; si no, manda la regla
  },
): Promise<boolean> {
  const e = await miEstudiante(db, u, d.estudianteId, true);
  const { quien } = d;
  if (quien !== "familia" && quien !== "escuela") throw new DatoInvalido("Elige quién cancela.");
  const aviso = d.avisoFecha || d.avisoHora ? fechaColombia(d.avisoFecha ?? "", d.avisoHora ?? "") : new Date();
  if (aviso.getTime() > Date.now() + 5 * 60_000) throw new DatoInvalido("La hora del aviso no puede estar en el futuro.");

  const clase = await db.query(
    `select inicia_en from clase where id = $1 and estudiante_id = $2 and estado = 'programada'`,
    [d.claseId, e.id],
  );
  const inicia = clase.rows[0]?.inicia_en as Date | undefined;
  if (!inicia) throw new DatoInvalido("Esa clase ya no está pendiente.");

  const usadas = await db.query(
    `select count(*) filter (where aviso_en <= inicia_en - make_interval(hours => $3))::int as a_tiempo,
            count(*) filter (where por_salud and aviso_en > inicia_en - make_interval(hours => $3))::int as salud
       from clase
      where estudiante_id = $1 and estado = 'cancelada' and cancelada_por = 'familia' and se_repone
        and date_trunc('month', inicia_en at time zone 'America/Bogota')
          = date_trunc('month', $2::timestamptz at time zone 'America/Bogota')`,
    [e.id, inicia, AVISO_HORAS],
  );
  const salud = quien === "familia" && !!d.salud;
  let repone = seRepone({
    quien,
    aTiempo: aviso <= limiteDeAviso(inicia),
    salud,
    previas: { aTiempo: usadas.rows[0].a_tiempo, salud: usadas.rows[0].salud },
  });
  // Lo que cancela la escuela siempre se repone
  if (quien === "familia" && (d.decision === "reponer" || d.decision === "contar")) repone = d.decision === "reponer";

  const r = await db.query(
    `update clase set estado = 'cancelada', cancelada_por = $3, aviso_en = $4, por_salud = $5, se_repone = $6
      where id = $1 and estudiante_id = $2 and estado = 'programada'`,
    [d.claseId, e.id, quien, aviso, salud, repone],
  );
  if (r.rowCount !== 1) throw new DatoInvalido("Esa clase ya no está pendiente.");
  await anotar(db, e.usuarioId, "cancelar_clase", `estudiante:${e.id}`);
  return repone;
}

export async function clasesDe(db: Db, u: Usuario | null, estudianteId: string, ahora = Date.now()): Promise<Clase[]> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ver_estudiantes")) throw new SinPermiso();
  const veTodos = u.roles.includes("direccion") || u.roles.includes("coordinacion");
  const permiso = await db.query(
    `select 1 from estudiante where id = $1 ${veTodos ? "" : "and (docente_id = $2 or acudiente_id = $2 or cuenta_id = $2)"}`,
    veTodos ? [estudianteId] : [estudianteId, u.id],
  );
  if (!permiso.rows[0]) throw new SinPermiso();

  // Lo que no corresponde al rol ni siquiera se pide a la base.
  // Estudiante y acudiente solo reciben el enlace desde 10 minutos antes de empezar.
  const equipo = puede(u.roles, "ver_ficha");
  const familia = u.roles.includes("acudiente");
  const enlaceCol = equipo
    ? "enlace"
    : `case when estado = 'programada' and $2::timestamptz >= date_trunc('milliseconds', inicia_en) - interval '${VENTANA_ENTRADA_MIN} minutes' and $2::timestamptz < date_trunc('milliseconds', inicia_en) + interval '2 hours' then enlace else null end as enlace`;
  const columnas = [
    `id, inicia_en, tema, ${enlaceCol}, enlace is not null as tiene_enlace, estado, se_repone, duracion_min`,
    equipo || familia ? "mensaje_familia" : "",
    equipo ? "nota_interna" : "",
  ].filter(Boolean).join(", ");
  const { rows } = await db.query(
    `select ${columnas} from clase where estudiante_id = $1 order by inicia_en desc limit 100`,
    equipo ? [estudianteId] : [estudianteId, new Date(ahora)],
  );
  return rows as Clase[];
}

// Próximas clases (incluye la que empezó hace menos de dos horas), de la más cercana a la más lejana.
export const proximas = (clases: Clase[], ahora = Date.now()): Clase[] =>
  clases.filter((c) => c.estado === "programada" && c.inicia_en.getTime() > ahora - 2 * 3600_000).reverse();

// Texto sugerido para la familia. La docente lo revisa y lo envía ella; nada sale solo.
export async function resumenSemanal(db: Db, u: Usuario | null, estudianteId: string): Promise<string> {
  const e = await miEstudiante(db, u, estudianteId, true);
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
      where e.autorizado_en is not null and e.autorizacion_version = '${AUTORIZACION.version}' and pago_vigente(e.id) is not null
      order by d.name nulls first, e.alias`,
  );
  return rows as FilaTablero[];
}

const formatoICS = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const escaparICS = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");

// Evento .ics para agregar a cualquier calendario sin conectar cuentas.
// Nunca incluye el nombre del menor ni el enlace de Meet (solo la dirección de la plataforma).
export async function eventoCalendarioDe(
  db: Db,
  u: Usuario | null,
  claseId: string,
  baseUrl: string,
  ahora = Date.now(),
): Promise<string> {
  if (!u || u.debeCambiarClave || !puede(u.roles, "ver_estudiantes")) throw new SinPermiso();
  const veTodos = u.roles.includes("direccion") || u.roles.includes("coordinacion");
  const { rows } = await db.query(
    `select c.id, c.inicia_en, c.duracion_min, c.tema, c.estado
       from clase c
       join estudiante e on e.id = c.estudiante_id
      where c.id = $1 ${veTodos ? "" : "and (e.docente_id = $2 or e.acudiente_id = $2 or e.cuenta_id = $2)"}`,
    veTodos ? [claseId] : [claseId, u.id],
  );
  const c = rows[0] as { id: string; inicia_en: Date; duracion_min: number; tema: string; estado: string } | undefined;
  if (!c) throw new SinPermiso();
  if (c.estado !== "programada") throw new DatoInvalido("Solo se pueden agregar al calendario las clases pendientes.");

  const fin = new Date(c.inicia_en.getTime() + (c.duracion_min || 60) * 60_000);
  const urlEntrada = `${baseUrl.replace(/\/+$/, "")}/inicio`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Escuela Pequenos Exploradores//Clases//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:clase-${c.id}@exploradores`,
    `DTSTAMP:${formatoICS(new Date(ahora))}`,
    `DTSTART:${formatoICS(c.inicia_en)}`,
    `DTEND:${formatoICS(fin)}`,
    "SUMMARY:Clase de refuerzo - Escuela Pequeños Exploradores",
    `DESCRIPTION:${escaparICS(`Tema: ${c.tema}\nEntra desde la plataforma 10 minutos antes: ${urlEntrada}`)}`,
    `LOCATION:${escaparICS(urlEntrada)}`,
    `URL:${urlEntrada}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
