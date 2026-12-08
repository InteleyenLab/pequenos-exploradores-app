"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PreguntaTarea, ResultadoRespuesta } from "../../../lib/practica.ts";
import { Expresion } from "../../componentes/mate.tsx";
import { enviarRespuestaPractica } from "../../acciones.ts";
import { PanelPista, TarjetaCorreccion } from "./escalera.tsx";

export function ClientePractica({ tareaId, inicial }: { tareaId: string; inicial: PreguntaTarea }) {
  const [pregunta, setPregunta] = useState<PreguntaTarea>(inicial);
  const [pista, setPista] = useState<ResultadoRespuesta | null>(null);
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
  }, [correccion, pregunta, pista]);

  if (correccion) {
    return (
      <section className="tarjeta centro">
        <TarjetaCorreccion
          correccion={correccion}
          botonRef={siguienteRef}
          onSiguiente={() => {
            setPregunta(correccion.siguiente);
            setCorreccion(null);
            setPista(null);
            setValor("");
            setAviso("");
          }}
        />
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
      if (res.resultado.fase === "pista") {
        setPista(res.resultado);
        setPregunta(res.resultado.siguiente);
        setValor("");
      } else {
        setPista(null);
        setCorreccion(res.resultado);
      }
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
      {pregunta.esRefuerzo && <p className="insignia docente">Uno parecido, ahora sin ayuda</p>}
      {instruccion && <p>{instruccion}</p>}
      <p className="ejercicio"><Expresion texto={pregunta.texto} /></p>
      <PanelPista pista={pista} />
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
