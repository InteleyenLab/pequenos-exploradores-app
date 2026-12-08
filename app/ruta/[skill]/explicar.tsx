"use client";

import { useState, useTransition } from "react";
import type { RespuestaIA } from "../../../lib/practica.ts";
import { elegirTema, explicarTema } from "../../acciones.ts";

export function Explicar({ skill, meta }: { skill: string; meta: string }) {
  const [respuesta, setRespuesta] = useState<RespuestaIA | null>(null);
  const [pensando, empezar] = useTransition();
  const pedir = () =>
    empezar(async () => {
      const r = await explicarTema(skill).catch(() => ({ aviso: "No hay conexión. Intenta de nuevo." }));
      setRespuesta(r);
    });

  if (respuesta && "explicacion" in respuesta) {
    return (
      <div className="explicacion-ia" aria-live="polite">
        <p>{respuesta.explicacion}</p>
        <p className="nota">Lo escribió una inteligencia artificial y puede equivocarse. Si tienes dudas, pregunta a tu docente.</p>
        {respuesta.falta && respuesta.falta.skill !== skill && (
          <form action={elegirTema.bind(null, respuesta.falta.skill, meta)}>
            <button className="btn claro">Repasar: {respuesta.falta.nombre}</button>
          </form>
        )}
      </div>
    );
  }
  return (
    <>
      <button type="button" className="btn claro" onClick={pedir} disabled={pensando}>
        {pensando ? "Pensando…" : "Explícamelo de otra forma"}
      </button>
      {respuesta && <p className="aviso" role="alert">{respuesta.aviso}</p>}
    </>
  );
}
