"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { PreguntaActual } from "../../../lib/diagnostico.ts";
import type { Etapa } from "../../../lib/reglas.ts";
import { Expresion } from "../../componentes/mate.tsx";
import { Respuesta } from "../../componentes/respuesta.tsx";
import { sonar, Sonoro } from "../../componentes/sonidos.tsx";
import { enviarRespuestaDiagnostico } from "../../acciones.ts";

export function ClienteDiagnostico({
  estudianteId,
  inicial,
  volverHref,
  etapa,
  color,
}: {
  color: string | null;
  etapa: Etapa;
  estudianteId: string;
  inicial: PreguntaActual;
  volverHref: string;
}) {
  const [pregunta, setPregunta] = useState<PreguntaActual>(inicial);
  const [valor, setValor] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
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
    if (entrada !== null && !entrada.trim()) return;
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
      return;
    }
    if (res.pregunta) {
      sonar(res.pregunta.terminado ? "logro" : "salto");
      setValor("");
      setPregunta(res.pregunta);
    }
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void enviar(valor);
  }

  return (
    <Sonoro etapa={etapa} color={color}>
      <section className="tarjeta centro reto">
        <p className="nota">Pregunta {pregunta.numero} · Esto no es una nota. Si no sabes, está bien decirlo.</p>
        {pregunta.instruccion && <p className="instruccion">{pregunta.instruccion}</p>}
        <p className={`ejercicio ${pregunta.texto.length > 18 ? "largo" : ""}`}><Expresion texto={pregunta.texto} /></p>
        <form onSubmit={manejarSubmit}>
          <Respuesta key={pregunta.numero} formato={{ tipo: "teclado" }} valor={valor} cambiar={setValor} desactivado={enviando} />
          <p className="aviso" role="alert">{aviso}</p>
          <div className="acciones">
            <button className="btn naranja" type="submit" disabled={enviando || !valor.trim()}>
              {enviando ? "Enviando…" : "Responder"}
            </button>
            <button className="btn claro" type="button" disabled={enviando} onClick={() => void enviar(null)}>
              No sé
            </button>
          </div>
        </form>
        <Link className="enlace" href={volverHref}>Pausar y seguir otro día</Link>
      </section>
    </Sonoro>
  );
}
