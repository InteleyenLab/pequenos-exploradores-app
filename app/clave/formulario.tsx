"use client";

import Link from "next/link";
import { useActionState } from "react";
import { cambiarClavePropia, type ResultadoClave } from "../acciones.ts";
import { Salir } from "../inicio/formularios.tsx";

export function FormularioClave({ nombre, obligatorio }: { nombre: string; obligatorio: boolean }) {
  const [r, enviar, enviando] = useActionState<ResultadoClave, FormData>(cambiarClavePropia, {});

  return (
    <form className="tarjeta" action={enviar}>
      <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
      <h1>Cambia tu clave</h1>
      <p className="nota">
        Hola, {nombre}. {obligatorio ? "Antes de entrar por primera vez o usar una clave nueva, elige" : "Elige"} una clave personal de al menos 8 caracteres.
      </p>
      <label className="campo">
        <span>Clave actual</span>
        <input name="actual" type="password" autoComplete="current-password" required />
      </label>
      <label className="campo">
        <span>Clave nueva</span>
        <input name="nueva" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      <label className="campo">
        <span>Repite la clave nueva</span>
        <input name="confirmacion" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      <p className="aviso" role="alert">{r.error}</p>
      <div className="acciones-fila">
        <button className="btn naranja" disabled={enviando}>{enviando ? "Guardando…" : "Guardar clave nueva"}</button>
        {!obligatorio && <Link className="btn claro" href="/inicio">Volver</Link>}
        <Salir />
      </div>
    </form>
  );
}
