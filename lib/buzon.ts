// Buzón de la dirección: recibe lo que se escribe en el formulario de contacto de la página pública.
import { createHash } from "node:crypto";
import { exigir, type Db, type Usuario } from "./escuela.ts";
import { anotar } from "./privacidad.ts";

import { GRADOS_CONTACTO, INTERESES_CONTACTO, MATERIAS_CONTACTO } from "./contacto-opciones.ts";
export { GRADOS_CONTACTO, INTERESES_CONTACTO, MATERIAS_CONTACTO };

const MAX_POR_HORA = 5;
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type DatosContacto = { nombre: string; contacto: string; grado: string; materia: string; interes: string; mensaje: string; trampa?: string; acepta?: boolean };
export class ContactoInvalido extends Error {}

// Un celular o un correo, para poder responder
export function contactoValido(c: string): boolean {
  const t = c.trim();
  if (CORREO.test(t)) return true;
  const digitos = t.replace(/[\s()+-]/g, "");
  return /^\d{7,15}$/.test(digitos);
}

const huella = (ip: string) => createHash("sha256").update(`buzon:${ip}`).digest("hex").slice(0, 32);

export async function recibirMensaje(db: Db, d: DatosContacto, ip: string): Promise<"ok"> {
  // Los programas que rellenan todo marcan la casilla oculta: se ignoran sin avisar
  if (d.trampa) return "ok";
  const nombre = d.nombre.trim();
  const contacto = d.contacto.trim();
  const mensaje = d.mensaje.trim();
  if (nombre.length < 2 || nombre.length > 60) throw new ContactoInvalido("Escribe tu nombre.");
  if (!contactoValido(contacto) || contacto.length > 80) throw new ContactoInvalido("Escribe un celular o un correo para poder responderte.");
  if (!(GRADOS_CONTACTO as readonly string[]).includes(d.grado) || !(MATERIAS_CONTACTO as readonly string[]).includes(d.materia) || !(INTERESES_CONTACTO as readonly string[]).includes(d.interes)) {
    throw new ContactoInvalido("Revisa las opciones elegidas.");
  }
  if (mensaje.length > 600) throw new ContactoInvalido("El mensaje es muy largo (máximo 600 letras).");
  if (!d.acepta) throw new ContactoInvalido("Acepta el uso de tus datos para que podamos responderte.");

  const h = huella(ip);
  const { rows } = await db.query(`select count(*)::int as n from mensaje_contacto where ip_hash = $1 and creado_en > now() - interval '1 hour'`, [h]);
  if (rows[0].n >= MAX_POR_HORA) throw new ContactoInvalido("Enviaste varios mensajes seguidos. Intenta de nuevo en un rato.");

  await db.query(
    `insert into mensaje_contacto (nombre, contacto, grado, materia, interes, mensaje, ip_hash) values ($1, $2, $3, $4, $5, $6, $7)`,
    [nombre, contacto, d.grado, d.materia, d.interes, mensaje, h],
  );
  return "ok";
}

// «Avísame» de Explorar: solo adultos dejan cómo contactarlos cuando algo esté listo
export type DatosAviso = { contacto: string; tema: string; trampa?: string; adulto?: boolean };

export async function recibirAviso(db: Db, d: DatosAviso, ip: string): Promise<"ok"> {
  if (d.trampa) return "ok";
  const contacto = d.contacto.trim();
  const tema = d.tema.trim().slice(0, 120);
  if (!contactoValido(contacto) || contacto.length > 80) throw new ContactoInvalido("Escribe un celular o un correo.");
  if (!d.adulto) throw new ContactoInvalido("Confirma que eres adulto y autorizas el uso de este dato.");
  if (!tema) throw new ContactoInvalido("No sabemos de qué avisarte. Recarga la página.");

  const h = huella(ip);
  const { rows } = await db.query(`select count(*)::int as n from mensaje_contacto where ip_hash = $1 and creado_en > now() - interval '1 hour'`, [h]);
  if (rows[0].n >= MAX_POR_HORA) throw new ContactoInvalido("Enviaste varios mensajes seguidos. Intenta de nuevo en un rato.");

  await db.query(
    `insert into mensaje_contacto (nombre, contacto, grado, materia, interes, mensaje, ip_hash) values ($1, $2, $3, $4, $5, $6, $7)`,
    ["Aviso desde Explorar", contacto, "—", "—", "Avísame cuando esté listo", tema, h],
  );
  return "ok";
}

export type Mensaje = { id: string; nombre: string; contacto: string; grado: string; materia: string; interes: string; mensaje: string; estado: "nuevo" | "atendido"; creado_en: Date; atendido_en: Date | null };

export async function buzon(db: Db, u: Usuario | null): Promise<{ mensajes: Mensaje[]; nuevos: number }> {
  exigir(u, "administrar");
  const { rows } = await db.query(
    `select id, nombre, contacto, grado, materia, interes, mensaje, estado, creado_en, atendido_en
       from mensaje_contacto order by (estado = 'nuevo') desc, creado_en desc limit 50`,
  );
  const { rows: n } = await db.query(`select count(*)::int as n from mensaje_contacto where estado = 'nuevo'`);
  return { mensajes: rows as Mensaje[], nuevos: n[0].n };
}

export async function marcarMensaje(db: Db, u: Usuario | null, id: string, atendido: boolean): Promise<void> {
  exigir(u, "administrar");
  const r = await db.query(
    `update mensaje_contacto set estado = $2, atendido_en = case when $3 then now() else null end, atendido_por = case when $3 then $4 else null end where id = $1`,
    [id, atendido ? "atendido" : "nuevo", atendido, u.id],
  );
  if (r.rowCount) await anotar(db, u.id, atendido ? "mensaje_atendido" : "mensaje_reabierto", `mensaje:${id}`);
}
