"use server";

import { revalidatePath } from "next/cache";
import * as clases from "../../lib/clases.ts";
import { pool } from "../../lib/db.ts";
import { SinPermiso } from "../../lib/escuela.ts";
import { usuarioActual } from "../../lib/sesion.ts";

export type Estado = { error?: string; ok?: string };

const texto = (f: FormData, k: string) => String(f.get(k) ?? "");

async function intentar(f: FormData, hecho: string, tarea: () => Promise<unknown>): Promise<Estado> {
  let resultado: unknown;
  try {
    resultado = await tarea();
  } catch (e) {
    if (e instanceof clases.DatoInvalido) return { error: e.message };
    if (e instanceof SinPermiso) return { error: "No tienes permiso para hacer esto." };
    console.error(e);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
  revalidatePath(`/estudiante/${texto(f, "estudianteId")}`);
  revalidatePath("/inicio");
  if (resultado === true) return { ok: `${hecho} Se repone.` };
  if (resultado === false) return { ok: `${hecho} Cuenta como dada.` };
  return { ok: hecho };
}

export async function programar(_: Estado, f: FormData): Promise<Estado> {
  const u = await usuarioActual();
  return intentar(f, "Clase agendada.", () =>
    clases.programarClase(pool, u, {
      estudianteId: texto(f, "estudianteId"),
      fecha: texto(f, "fecha"),
      hora: texto(f, "hora"),
      tema: texto(f, "tema"),
      enlace: texto(f, "enlace"),
    }),
  );
}

export async function guardarEnlace(_: Estado, f: FormData): Promise<Estado> {
  const u = await usuarioActual();
  const enlace = texto(f, "enlace");
  return intentar(f, enlace.trim() ? "Enlace de Meet guardado." : "Enlace de Meet quitado.", () =>
    clases.guardarEnlaceClase(pool, u, {
      estudianteId: texto(f, "estudianteId"),
      claseId: texto(f, "claseId"),
      enlace,
    }),
  );
}

export async function registrar(_: Estado, f: FormData): Promise<Estado> {
  const u = await usuarioActual();
  return intentar(f, "Clase registrada.", () =>
    clases.registrarClase(pool, u, {
      estudianteId: texto(f, "estudianteId"),
      claseId: texto(f, "claseId") || undefined,
      fecha: texto(f, "fecha"),
      hora: texto(f, "hora"),
      tema: texto(f, "tema"),
      notaInterna: texto(f, "notaInterna"),
      mensajeFamilia: texto(f, "mensajeFamilia"),
      duracion: Number(texto(f, "duracion") || 60),
    }),
  );
}

export async function cancelar(_: Estado, f: FormData): Promise<Estado> {
  const u = await usuarioActual();
  return intentar(f, "Clase cancelada.", () =>
    clases.cancelarClase(pool, u, {
      estudianteId: texto(f, "estudianteId"),
      claseId: texto(f, "claseId"),
      quien: texto(f, "quien"),
      avisoFecha: texto(f, "avisoFecha"),
      avisoHora: texto(f, "avisoHora"),
      salud: f.get("salud") === "on",
      decision: texto(f, "decision"),
    }),
  );
}
