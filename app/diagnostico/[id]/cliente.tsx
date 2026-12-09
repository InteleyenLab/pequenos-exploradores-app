"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { PreguntaActual, ResultadoEstudiante } from "../../../lib/diagnostico.ts";
import type { EtapaId } from "../../../lib/metodologia.ts";
import type { Etapa } from "../../../lib/reglas.ts";
import { Expresion } from "../../componentes/mate.tsx";
import { Respuesta } from "../../componentes/respuesta.tsx";
import { sonar, Sonoro } from "../../componentes/sonidos.tsx";
import { enviarRespuestaDiagnostico, verResultadoDiagnostico } from "../../acciones.ts";

// Cada etapa le habla distinto al estudiante: frases cortas y alegres para los pequeños, sobrio para quien se prepara para Saber 11
const VOZ: Record<EtapaId, { intro: string; responder: string; nose: string; titulo: (a: string) => string; cierre: string; fuertes: string; reforzar: string; empezar: string }> = {
  inicial: {
    intro: "¡Vamos a explorar! Responde lo que sepas. Si no sabes, toca «No lo sé todavía». Nada de esto es una nota.",
    responder: "¡Listo!", nose: "No lo sé todavía",
    titulo: (a) => `¡Lo lograste, ${a}!`, cierre: "Ya sabemos por dónde empezar a jugar.",
    fuertes: "Esto ya lo sabes", reforzar: "Vamos a jugar con esto primero", empezar: "¡Empezar mi aventura!",
  },
  primaria: {
    intro: "Esto no es una nota. Cada respuesta nos ayuda a saber por dónde empezar. Si no sabes, está bien decirlo.",
    responder: "Responder", nose: "No sé",
    titulo: (a) => `¡Listo, ${a}!`, cierre: "Terminaste el recorrido y ya sabemos por dónde empezar.",
    fuertes: "Lo que ya dominas", reforzar: "Por aquí conviene empezar", empezar: "Empezar mi camino",
  },
  media: {
    intro: "Diagnóstico de entrada. No es una nota: sirve para ubicar tu punto de partida. Si no sabes algo, marca «No sé».",
    responder: "Responder", nose: "No sé",
    titulo: (a) => `Diagnóstico terminado, ${a}`, cierre: "Con tus respuestas armamos tu punto de partida.",
    fuertes: "Lo que ya dominas", reforzar: "Conviene reforzar primero", empezar: "Empezar mi camino",
  },
  avanzada: {
    intro: "Diagnóstico de entrada. Sirve para ubicar tu punto de partida y priorizar lo que más te conviene reforzar antes de Saber 11. Marca «No sé» cuando no tengas claro el procedimiento.",
    responder: "Responder", nose: "No sé",
    titulo: (a) => `Diagnóstico completo, ${a}`, cierre: "Este es tu punto de partida.",
    fuertes: "Dominado", reforzar: "Prioridad de refuerzo", empezar: "Ir a mi camino",
  },
};

export function ClienteDiagnostico({
  estudianteId,
  inicial,
  volverHref,
  etapa,
  tono,
  maximo,
  esEstudiante,
  color,
}: {
  color: string | null;
  etapa: Etapa;
  tono: EtapaId;
  maximo: number;
  esEstudiante: boolean;
  estudianteId: string;
  inicial: PreguntaActual;
  volverHref: string;
}) {
  const voz = VOZ[tono];
  const [pregunta, setPregunta] = useState<PreguntaActual>(inicial);
  const [valor, setValor] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoEstudiante | null>(null);
  const terminado = pregunta.terminado;

  useEffect(() => {
    if (terminado) verResultadoDiagnostico(estudianteId).then(setResultado).catch(() => {});
  }, [terminado, estudianteId]);

  if (pregunta.terminado) {
    return (
      <Sonoro etapa={etapa} color={color}>
        <section className={`tarjeta centro resultado-diag diag-${tono}`}>
          <h1>{voz.titulo(pregunta.alias)}</h1>
          <p>{voz.cierre}</p>
          {resultado && (
            <>
              <p className="punto-partida">Tu punto de partida: <strong>nivel {resultado.nivel}</strong></p>
              {resultado.fuertes.length > 0 && (
                <div className="diag-bloque fuertes">
                  <h2>{voz.fuertes}</h2>
                  <ul>{resultado.fuertes.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              )}
              {resultado.reforzar.length > 0 && (
                <div className="diag-bloque reforzar">
                  <h2>{voz.reforzar}</h2>
                  <ul>{resultado.reforzar.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              )}
              <div className="diag-bloque hilos">
                <h2>Tu avance por tipo de matemáticas</h2>
                <ul>
                  {resultado.hilos.map((h) => (
                    <li key={h.nombre}>
                      <strong>{h.nombre}</strong>: {h.hasta ? `firme hasta ${h.hasta}°` : "aún sin comprobar"}
                      {h.porReforzar > 0 && ` · ${h.porReforzar} ${h.porReforzar === 1 ? "tema" : "temas"} por reforzar`}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
          <Link className="btn naranja" href={esEstudiante ? "/camino" : volverHref}>{esEstudiante ? voz.empezar : "Continuar"}</Link>
          {esEstudiante && <Link className="enlace" href={volverHref}>Ir al inicio</Link>}
        </section>
      </Sonoro>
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
      <section className={`tarjeta centro reto diag-${tono}`}>
        <progress className="meta" value={pregunta.numero - 1} max={maximo} aria-label="Avance del diagnóstico" />
        <p className="nota">Pregunta {pregunta.numero} · puede durar hasta {maximo}, pero muchas veces termina antes.</p>
        {pregunta.numero === 1 && <p className="diag-intro">{voz.intro}</p>}
        {pregunta.instruccion && <p className="instruccion">{pregunta.instruccion}</p>}
        <p className={`ejercicio ${pregunta.texto.length > 18 ? "largo" : ""}`}><Expresion texto={pregunta.texto} /></p>
        <form onSubmit={manejarSubmit}>
          <Respuesta key={pregunta.numero} formato={{ tipo: "teclado" }} valor={valor} cambiar={setValor} desactivado={enviando} />
          <p className="aviso" role="alert">{aviso}</p>
          <div className="acciones">
            <button className="btn naranja" type="submit" disabled={enviando || !valor.trim()}>
              {enviando ? "Enviando…" : voz.responder}
            </button>
            <button className="btn claro" type="button" disabled={enviando} onClick={() => void enviar(null)}>
              {voz.nose}
            </button>
          </div>
        </form>
        <Link className="enlace" href={volverHref}>Pausar y seguir otro día</Link>
      </section>
    </Sonoro>
  );
}
