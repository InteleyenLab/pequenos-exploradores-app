"use server";

// Lo que el navegador puede pedir. La identidad sale siempre de la sesión, nunca del formulario.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { pool } from "../lib/db.ts";
import * as buzon from "../lib/buzon.ts";
import * as presencia from "../lib/presencia.ts";
import { responderDiagnostico, resultadoDe, type PreguntaActual, type ResultadoEstudiante } from "../lib/diagnostico.ts";
import { borrarEstudiante } from "../lib/datos.ts";
import * as escuela from "../lib/escuela.ts";
import { puedeVerLeccion } from "../lib/lecciones-primaria.ts";
import { GRADO_DE } from "../lib/motor.ts";
import { calificarMuestra, resolverSkill, type ResultadoMuestra } from "../lib/muestra.ts";
import * as practica from "../lib/practica.ts";
import { usuarioActual } from "../lib/sesion.ts";

const texto = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function cambiarPlan(f: FormData) {
  await escuela.cambiarPlan(pool, await usuarioActual(), texto(f, "id"), texto(f, "plan"));
  revalidatePath("/inicio");
}
export async function cambiarClases(f: FormData) {
  await escuela.cambiarClases(pool, await usuarioActual(), texto(f, "id"), Number(texto(f, "clases")));
  revalidatePath("/inicio");
}
export async function asignarDocente(f: FormData) {
  await escuela.asignarDocente(pool, await usuarioActual(), texto(f, "id"), texto(f, "docente"));
  revalidatePath("/inicio");
}
export async function marcarPago(f: FormData) {
  await escuela.marcarPago(pool, await usuarioActual(), texto(f, "id"), texto(f, "pagado") === "si", texto(f, "mes") || undefined);
  revalidatePath("/inicio");
}
export type ResultadoAviso = { error?: string };

export async function cambiarTambienDocente(_: ResultadoAviso, f: FormData): Promise<ResultadoAviso> {
  try {
    await escuela.activarRolDocente(pool, await usuarioActual(), texto(f, "activo") === "si");
    revalidatePath("/inicio");
    return {};
  } catch (e) {
    if (e instanceof escuela.SinPermiso) return { error: "No tienes permiso para esto." };
    if (e instanceof Error && /reasigna/i.test(e.message)) return { error: e.message };
    console.error(e);
    return { error: "No se pudo guardar el cambio." };
  }
}
export async function autorizar(f: FormData) {
  if (!f.get("acepto") || !f.get("informado")) return;
  await escuela.autorizar(pool, await usuarioActual(), texto(f, "id"), !!f.get("ia"));
  revalidatePath("/inicio");
}

export async function permitirIA(f: FormData) {
  await escuela.permitirIA(pool, await usuarioActual(), texto(f, "id"), texto(f, "ia") === "si");
  revalidatePath("/inicio");
}

export async function retirarAutorizacion(f: FormData) {
  if (!f.get("entiendo")) return;
  await escuela.retirarAutorizacion(pool, await usuarioActual(), texto(f, "id"));
  revalidatePath("/inicio");
}

export async function borrarDatos(_: ResultadoAviso, f: FormData): Promise<{ error?: string; ok?: string }> {
  try {
    await borrarEstudiante(pool, await usuarioActual(), texto(f, "id"), texto(f, "confirmacion"));
  } catch (e) {
    if (e instanceof escuela.SinPermiso) return { error: "No tienes permiso para esto." };
    if (e instanceof Error && /escribe el apodo/.test(e.message)) return { error: e.message };
    console.error(e);
    return { error: "No se pudo borrar." };
  }
  revalidatePath("/inicio");
  return { ok: "Datos borrados." };
}

export type Resultado = { error?: string; credenciales?: escuela.Credencial[] };

async function conResultado(tarea: () => Promise<escuela.Credencial[]>): Promise<Resultado> {
  try {
    const credenciales = await tarea();
    revalidatePath("/inicio");
    return { credenciales };
  } catch (e) {
    if (e instanceof escuela.SinPermiso) return { error: "No tienes permiso para esto." };
    console.error(e);
    return { error: e instanceof Error && /Apodo|Acudiente|Nombre|Grado|Plan/.test(e.message) ? e.message : "No se pudo guardar." };
  }
}

export async function inscribir(_: Resultado, f: FormData) {
  return conResultado(async () =>
    escuela.inscribir(pool, await usuarioActual(), {
      alias: texto(f, "alias"),
      grado: Number(texto(f, "grado")),
      plan: texto(f, "plan"),
      clases: Number(texto(f, "clases")) || undefined,
      acudienteId: texto(f, "acudienteId") || undefined,
      acudiente: texto(f, "acudiente"),
    }),
  );
}
export async function crearDocente(_: Resultado, f: FormData) {
  return conResultado(async () => [await escuela.crearDocente(pool, await usuarioActual(), texto(f, "nombre"))]);
}
export async function crearCoordinacion(_: Resultado, f: FormData) {
  return conResultado(async () => [await escuela.crearCoordinacion(pool, await usuarioActual(), texto(f, "nombre"))]);
}
export async function nuevaClave(_: Resultado, f: FormData) {
  return conResultado(async () => [await escuela.nuevaClavePara(pool, await usuarioActual(), texto(f, "cuenta"))]);
}

export type ResultadoClave = { error?: string };

export async function cambiarClavePropia(_: ResultadoClave, f: FormData): Promise<ResultadoClave> {
  const u = await usuarioActual();
  if (!u) return { error: "Tu sesión se cerró. Vuelve a entrar." };
  const actual = texto(f, "actual");
  const nueva = texto(f, "nueva");
  const confirmacion = texto(f, "confirmacion");
  if (nueva !== confirmacion) return { error: "Las dos claves nuevas no coinciden." };
  try {
    await escuela.cambiarMiClave(pool, u, await headers(), actual, nueva);
  } catch (e) {
    if (e instanceof Error && /8 caracteres|distinta/.test(e.message)) return { error: e.message };
    const textoError = e instanceof Error ? e.message : "";
    const codigo = (e as { body?: { code?: string }; code?: string } | null)?.body?.code ?? (e as { code?: string } | null)?.code ?? "";
    if (codigo === "INVALID_PASSWORD" || /invalid password/i.test(textoError)) {
      return { error: "La clave actual no es correcta." };
    }
    console.error(e);
    return { error: "No se pudo cambiar la clave." };
  }
  redirect("/inicio");
}

export type ResultadoDiagnostico = { pregunta?: PreguntaActual; error?: string };

export async function enviarRespuestaDiagnostico(
  estudianteId: string,
  numero: number,
  entrada: string | null,
): Promise<ResultadoDiagnostico> {
  try {
    const pregunta = await responderDiagnostico(pool, await usuarioActual(), estudianteId, numero, entrada);
    revalidatePath("/inicio");
    revalidatePath(`/diagnostico/${estudianteId}`);
    return { pregunta };
  } catch (e) {
    if (e instanceof escuela.SinPermiso) return { error: "No tienes permiso para responder este diagnóstico." };
    if (e instanceof Error && /Escribe un número|No hay diagnóstico|Número de pregunta|No hay un diagnóstico/.test(e.message)) {
      return { error: e.message };
    }
    console.error(e);
    return { error: "No se pudo guardar la respuesta." };
  }
}

export async function verResultadoDiagnostico(estudianteId: string): Promise<ResultadoEstudiante | null> {
  try {
    return await resultadoDe(pool, await usuarioActual(), estudianteId);
  } catch (e) {
    if (!(e instanceof escuela.SinPermiso)) console.error(e);
    return null;
  }
}

export async function latidoPresencia(): Promise<void> {
  try {
    await presencia.latido(pool, await usuarioActual());
  } catch (e) {
    console.error(e);
  }
}

export async function cerrarSesion(): Promise<void> {
  try {
    await presencia.salida(pool, await usuarioActual());
  } catch (e) {
    console.error(e);
  }
}

export type ResultadoContacto = { error?: string; enviado?: boolean };

// Formulario público de contacto: no pide sesión; guarda en el buzón de la dirección
export async function enviarContacto(_: ResultadoContacto, f: FormData): Promise<ResultadoContacto> {
  try {
    const h = await headers();
    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "desconocida";
    await buzon.recibirMensaje(pool, {
      nombre: texto(f, "nombre"), contacto: texto(f, "contacto"), grado: texto(f, "grado"), materia: texto(f, "materia"),
      interes: texto(f, "interes"), mensaje: texto(f, "mensaje"), trampa: texto(f, "sitio_web"), acepta: texto(f, "acepta") === "si",
    }, ip);
    return { enviado: true };
  } catch (e) {
    if (e instanceof buzon.ContactoInvalido) return { error: e.message };
    console.error(e);
    return { error: "No pudimos guardar tu mensaje. Intenta de nuevo o escríbenos por WhatsApp." };
  }
}

export async function enviarAviso(_: ResultadoContacto, f: FormData): Promise<ResultadoContacto> {
  try {
    const h = await headers();
    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "desconocida";
    await buzon.recibirAviso(pool, {
      contacto: texto(f, "contacto"), tema: texto(f, "tema"), trampa: texto(f, "sitio_web"), adulto: texto(f, "adulto") === "si",
    }, ip);
    return { enviado: true };
  } catch (e) {
    if (e instanceof buzon.ContactoInvalido) return { error: e.message };
    console.error(e);
    return { error: "No pudimos guardar el aviso. Intenta de nuevo en un rato." };
  }
}

export async function marcarMensaje(f: FormData) {
  await buzon.marcarMensaje(pool, await usuarioActual(), texto(f, "id"), texto(f, "atendido") === "si");
  revalidatePath("/inicio");
}

export async function asignarPractica(f: FormData) {
  const estudianteId = texto(f, "estudianteId");
  await practica.asignarTarea(pool, await usuarioActual(), estudianteId, texto(f, "habilidad"));
  revalidatePath("/inicio");
  revalidatePath(`/estudiante/${estudianteId}`);
}

export async function cambiarPractica(f: FormData) {
  const estudianteId = texto(f, "estudianteId");
  const tareaId = texto(f, "tareaId");
  await practica.cambiarTemaTarea(pool, await usuarioActual(), tareaId, texto(f, "habilidad"));
  revalidatePath("/inicio");
  revalidatePath(`/estudiante/${estudianteId}`);
  revalidatePath(`/practica/${tareaId}`);
}

export async function quitarPractica(f: FormData) {
  const estudianteId = texto(f, "estudianteId");
  const tareaId = texto(f, "tareaId");
  await practica.quitarTarea(pool, await usuarioActual(), tareaId);
  revalidatePath("/inicio");
  revalidatePath(`/estudiante/${estudianteId}`);
  revalidatePath(`/practica/${tareaId}`);
}

// Otra práctica pendiente del mismo estudiante, para seguir sin volver al inicio
export async function siguientePractica(tareaId: string): Promise<{ id: string; nombre: string } | null> {
  const u = await usuarioActual();
  if (!u) return null;
  const { rows } = await pool.query(`select id from estudiante where cuenta_id = $1`, [u.id]);
  if (!rows[0]) return null;
  const otra = (await practica.tareasDe(pool, u, rows[0].id)).find((t) => t.pendiente && t.id !== tareaId);
  return otra ? { id: otra.id, nombre: otra.nombre } : null;
}

export type ResultadoPractica = { resultado?: practica.ResultadoRespuesta; error?: string };

export async function enviarRespuestaPractica(
  tareaId: string,
  orden: number,
  entrada: string,
): Promise<ResultadoPractica> {
  try {
    const resultado = await practica.responderTarea(pool, await usuarioActual(), tareaId, orden, entrada);
    revalidatePath("/inicio");
    revalidatePath(`/practica/${tareaId}`);
    return { resultado };
  } catch (e) {
    if (e instanceof escuela.SinPermiso) return { error: "No tienes permiso para responder esta práctica." };
    if (e instanceof Error && /Escribe un número|Esta práctica ya terminó|Número de ejercicio/.test(e.message)) {
      return { error: e.message };
    }
    console.error(e);
    return { error: "No se pudo guardar la respuesta." };
  }
}

// meta: el tema al que quiere llegar, para volver a su ruta al terminar. Desde un formulario llega otra cosa y se ignora.
export async function elegirTema(skill: string, meta?: unknown): Promise<void> {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  const id = await practica.practicarTema(pool, u, skill);
  redirect(typeof meta === "string" && meta !== skill ? `/practica/${id}?meta=${encodeURIComponent(meta)}` : `/practica/${id}`);
}

export async function siguienteDelCurso(tareaId: string): Promise<{ skill: string; nombre: string } | null> {
  try {
    return await practica.siguienteTemaCurso(pool, await usuarioActual(), tareaId);
  } catch (e) {
    if (!(e instanceof escuela.SinPermiso)) console.error(e);
    return null;
  }
}

export async function pedirAyuda(tareaId: string, pedido: practica.PedidoAyuda): Promise<practica.RespuestaAyuda> {
  try {
    return await practica.ayudaEnReto(pool, await usuarioActual(), tareaId, pedido);
  } catch (e) {
    if (!(e instanceof escuela.SinPermiso)) console.error(e);
    return { aviso: "No pude traer la ayuda. Intenta otra vez." };
  }
}

export async function explicarTema(skill: string): Promise<practica.RespuestaIA> {
  try {
    return await practica.explicarConIA(pool, await usuarioActual(), skill);
  } catch (e) {
    if (!(e instanceof escuela.SinPermiso)) console.error(e);
    return { aviso: "No se pudo traer la explicación." };
  }
}

export async function elegirColor(f: FormData) {
  await escuela.cambiarColor(pool, await usuarioActual(), texto(f, "color"));
  revalidatePath("/inicio");
}

export async function comprobarMuestra(
  skillRaw: string,
  semilla: number,
  entrada: string,
  fallosPrevios: number,
): Promise<{ resultado?: ResultadoMuestra; error?: string }> {
  try {
    const u = await usuarioActual();
    if (!u || u.debeCambiarClave) return { error: "Inicia sesión para comprobar el reto." };
    const skill = resolverSkill(skillRaw);
    if (!skill) return { error: "Lección no encontrada." };

    const esEquipo = u.roles.some((r) => r === "docente" || r === "coordinacion" || r === "direccion");
    let gradoEstudiante: number | null = null;
    if (!esEquipo && u.roles.includes("estudiante")) {
      const { rows } = await pool.query(`select grado from estudiante where cuenta_id = $1`, [u.id]);
      gradoEstudiante = (rows[0]?.grado as number | undefined) ?? null;
    }
    if (!puedeVerLeccion(u.roles, gradoEstudiante, GRADO_DE[skill])) {
      return { error: "No tienes permiso para comprobar esta lección." };
    }
    if (!Number.isFinite(semilla)) return { error: "Reto no válido." };

    const resultado = calificarMuestra(skill, semilla, entrada, fallosPrevios);
    return { resultado };
  } catch (e) {
    if (e instanceof Error && /Escribe un número/.test(e.message)) {
      return { error: e.message };
    }
    console.error(e);
    return { error: "No se pudo comprobar tu respuesta." };
  }
}
