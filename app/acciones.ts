"use server";

// Lo que el navegador puede pedir. La identidad sale siempre de la sesión, nunca del formulario.
import { revalidatePath } from "next/cache";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import { usuarioActual } from "../lib/sesion.ts";

const texto = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function cambiarPlan(f: FormData) {
  await escuela.cambiarPlan(pool, await usuarioActual(), texto(f, "id"), texto(f, "plan"));
  revalidatePath("/inicio");
}
export async function asignarDocente(f: FormData) {
  await escuela.asignarDocente(pool, await usuarioActual(), texto(f, "id"), texto(f, "docente"));
  revalidatePath("/inicio");
}
export async function marcarPago(f: FormData) {
  await escuela.marcarPago(pool, await usuarioActual(), texto(f, "id"), texto(f, "pagado") === "si");
  revalidatePath("/inicio");
}
export async function autorizar(f: FormData) {
  if (!f.get("acepto") || !f.get("informado")) return;
  await escuela.autorizar(pool, await usuarioActual(), texto(f, "id"));
  revalidatePath("/inicio");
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
      acudienteId: texto(f, "acudienteId") || undefined,
      acudiente: texto(f, "acudiente"),
    }),
  );
}
export async function crearDocente(_: Resultado, f: FormData) {
  return conResultado(async () => [await escuela.crearDocente(await usuarioActual(), texto(f, "nombre"))]);
}
export async function nuevaClave(_: Resultado, f: FormData) {
  return conResultado(async () => [await escuela.nuevaClavePara(pool, await usuarioActual(), texto(f, "cuenta"))]);
}
