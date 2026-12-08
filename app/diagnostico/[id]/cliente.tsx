"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PreguntaActual } from "../../../lib/diagnostico.ts";
import { Expresion } from "../../componentes/mate.tsx";
import { TeclasMate } from "../../componentes/teclas.tsx";
import { enviarRespuestaDiagnostico } from "../../acciones.ts";

export function ClienteDiagnostico({
  estudianteId,
  inicial,
  volverHref,
}: {
  estudianteId: string;
  inicial: PreguntaActual;
  volverHref: string;
}) {
  const [pregunta, setPregunta] = useState<PreguntaActual>(inicial);
  const [valor, setValor] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!pregunta.terminado) {
      inputRef.current?.focus();
    }
  }, [pregunta]);

  if (pregunta.terminado) {
    return (
      <section className="tarjeta centro">
        <h1>¡Listo, {pregunta.alias}!</h1>
        <p>Terminaste el recorrido. Cada respuesta nos ayuda a saber por dónde empezar.</p>
        <Link className="btn naranja" href={volverHref}>Continuar</Link>
      </section>
    );
  }

  const numeroActual = pregunta.numero;

  async function enviar(entrada: string | null) {
    if (enviando) return;
    if (entrada !== null && !entrada.trim()) {
      setAviso("Escribe un número, por ejemplo 7, -3 o 3/4.");
      inputRef.current?.focus();
      return;
    }
    setEnviando(true);
    setAviso("");
    const res = await enviarRespuestaDiagnostico(estudianteId, numeroActual, entrada).catch(() => null);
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
    if (res.pregunta) {
      setValor("");
      setPregunta(res.pregunta);
    }
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void enviar(valor);
  }

  const instruccion = pregunta.texto.startsWith("Completa")
    ? null
    : pregunta.texto.includes("=")
      ? "¿Cuánto vale x?"
      : "Calcula:";

  return (
    <section className="tarjeta centro">
      <p className="nota">Pregunta {pregunta.numero} · Esto no es una nota. Si no sabes, está bien decirlo.</p>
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
            inputMode="decimal"
            enterKeyHint="send"
            autoComplete="off"
            disabled={enviando}
          />
        </label>
        <TeclasMate inputRef={inputRef} valor={valor} cambiar={setValor} desactivado={enviando} />
        <p className="aviso" role="alert">{aviso}</p>
        <div className="acciones">
          <button className="btn naranja" type="submit" disabled={enviando}>
            {enviando ? "Enviando…" : "Responder"}
          </button>
          <button className="btn claro" type="button" disabled={enviando} onClick={() => void enviar(null)}>
            No sé
          </button>
        </div>
      </form>
      <Link className="enlace" href={volverHref}>Pausar y seguir otro día</Link>
    </section>
  );
}
