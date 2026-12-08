"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PreguntaTarea, ResultadoRespuesta } from "../../../lib/practica.ts";
import { ApoyoSvg } from "../../componentes/apoyos-svg.tsx";
import { Expresion } from "../../componentes/mate.tsx";
import { enviarRespuestaPractica } from "../../acciones.ts";

export function ClientePractica({ tareaId, inicial }: { tareaId: string; inicial: PreguntaTarea }) {
  const [pregunta, setPregunta] = useState<PreguntaTarea>(inicial);
  const [correccion, setCorreccion] = useState<ResultadoRespuesta | null>(null);
  const [valor, setValor] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const siguienteRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (correccion) {
      siguienteRef.current?.focus();
    } else if (!pregunta.terminada) {
      inputRef.current?.focus();
    }
  }, [correccion, pregunta]);

  if (correccion) {
    return (
      <section className={`tarjeta centro ${correccion.correcta ? "acierto" : "fallo"}`}>
        <h1>{correccion.correcta ? "¡Muy bien! ★" : "Casi. Miremos"}</h1>
        <p className="ejercicio"><Expresion texto={correccion.texto} /></p>
        {!correccion.correcta && (
          <>
            <p>Respondiste <Expresion texto={correccion.dada} />. La respuesta es <Expresion texto={correccion.esperada} />.</p>
            {correccion.causa && <p>Puede que haya pasado esto: {correccion.causa.toLowerCase()}.</p>}
            <ApoyoSvg apoyo={correccion.apoyo} />
            <p className="nota">{correccion.explicacion}</p>
          </>
        )}
        <button
          ref={siguienteRef}
          type="button"
          className="btn naranja"
          onClick={() => {
            setPregunta(correccion.siguiente);
            setCorreccion(null);
            setValor("");
            setAviso("");
          }}
        >
          Siguiente
        </button>
      </section>
    );
  }

  if (pregunta.terminada) {
    return (
      <section className="tarjeta centro">
        <h1>¡Práctica terminada!</h1>
        <p className="estrellas">★ {pregunta.aciertos} de {pregunta.total}</p>
        <Link className="btn naranja" href="/inicio">Volver</Link>
      </section>
    );
  }

  const ordenActual = pregunta.orden;

  async function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    if (!valor.trim()) {
      setAviso("Escribe un número, por ejemplo 7, -3 o 3/4.");
      inputRef.current?.focus();
      return;
    }
    setEnviando(true);
    setAviso("");
    const res = await enviarRespuestaPractica(tareaId, ordenActual, valor).catch(() => null);
    setEnviando(false);
    if (!res) {
      setAviso("No hay conexión. Intenta de nuevo.");
      return;
    }
    if (res.error) {
      setAviso(res.error);
      inputRef.current?.focus();
      return;
    }
    if (res.resultado) {
      setCorreccion(res.resultado);
    }
  }

  const instruccion = pregunta.texto.startsWith("Completa")
    ? null
    : pregunta.texto.includes("=")
      ? "¿Cuánto vale x?"
      : "Calcula:";

  return (
    <section className="tarjeta centro">
      <p className="nota">{pregunta.nombre} · {pregunta.orden} de {pregunta.total}</p>
      {instruccion && <p>{instruccion}</p>}
      <p className="ejercicio"><Expresion texto={pregunta.texto} /></p>
      <form onSubmit={manejarSubmit}>
        <label className="campo" htmlFor="respuesta">
          <span>Tu respuesta</span>
          <input
            ref={inputRef}
            id="respuesta"
            name="respuesta"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            autoComplete="off"
            aria-describedby="ayuda"
            disabled={enviando}
          />
        </label>
        <p className="nota" id="ayuda">Fracciones con / (ejemplo: 3/4). Negativos con - (ejemplo: -5).</p>
        <p className="aviso" role="alert">{aviso}</p>
        <div className="acciones">
          <button className="btn naranja" type="submit" disabled={enviando}>
            {enviando ? "Revisando…" : "Responder"}
          </button>
        </div>
      </form>
      <Link className="enlace" href="/inicio">Volver al inicio</Link>
    </section>
  );
}
