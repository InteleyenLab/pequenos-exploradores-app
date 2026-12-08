"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import type { Estado } from "./acciones.ts";
import { enlaceWhatsApp } from "./whatsapp.ts";

export function FormClase({
  accion,
  boton,
  claseBoton = "btn",
  children,
}: {
  accion: (previo: Estado, datos: FormData) => Promise<Estado>;
  boton: string;
  claseBoton?: string;
  children: ReactNode;
}) {
  // Si hay error, React vacía el formulario: se vuelven a poner los valores escritos
  const [estado, enviar, enviando] = useActionState<Estado & { datos?: Record<string, string> }, FormData>(
    async (previo, datos) => {
      const r = await accion(previo, datos);
      return { ...r, datos: r.error ? (Object.fromEntries(datos) as Record<string, string>) : undefined };
    },
    {},
  );
  return (
    <form
      className="form-clase"
      action={enviar}
      ref={(f) => {
        if (!f || !estado.datos) return;
        for (const [nombre, valor] of Object.entries(estado.datos)) {
          const campo = f.elements.namedItem(nombre);
          if (campo instanceof HTMLInputElement && campo.type === "checkbox") campo.checked = true;
          else if (campo instanceof HTMLInputElement || campo instanceof HTMLTextAreaElement || campo instanceof HTMLSelectElement) {
            campo.value = valor;
          }
        }
      }}
    >
      {children}
      <p className={estado.error ? "aviso" : "nota"} role="status">{estado.error ?? estado.ok ?? ""}</p>
      <button className={claseBoton} disabled={enviando}>{enviando ? "Guardando…" : boton}</button>
    </form>
  );
}

export function ResumenParaEnviar({ inicial }: { inicial: string }) {
  const [mensaje, setMensaje] = useState(inicial);
  return (
    <div className="form-clase">
      <label className="campo">
        <span>Revísalo y cámbialo antes de enviarlo</span>
        <textarea rows={10} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
      </label>
      <a className="btn naranja" href={enlaceWhatsApp(mensaje)} target="_blank" rel="noopener noreferrer">
        Abrir en WhatsApp
      </a>
    </div>
  );
}

// Actualiza la vista del servidor cuando llega la hora de entrar a clase, sin recargar la página ni borrar formularios.
export function RefrescarAgenda({ esperaMs, marca }: { esperaMs: number | null; marca: number }) {
  const router = useRouter();
  useEffect(() => {
    if (esperaMs === null) return;
    const objetivo = Date.now() + esperaMs + 500;
    let reloj: ReturnType<typeof setTimeout> | undefined;
    let enviado = false;
    const revisar = () => {
      if (enviado || document.visibilityState === "hidden") return;
      const falta = objetivo - Date.now();
      if (falta <= 0) {
        enviado = true;
        router.refresh();
        return;
      }
      reloj = setTimeout(revisar, Math.min(falta, 60_000));
    };
    revisar();
    document.addEventListener("visibilitychange", revisar);
    return () => {
      clearTimeout(reloj);
      document.removeEventListener("visibilitychange", revisar);
    };
  }, [esperaMs, marca, router]);
  return null;
}
