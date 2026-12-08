"use client";

import type { RefObject } from "react";
import type { ResultadoRespuesta } from "../../../lib/practica.ts";
import { ApoyoSvg } from "../../componentes/apoyos-svg.tsx";
import { ExploradorSvg } from "../../componentes/explorador.tsx";
import { Confeti } from "../../componentes/fiesta.tsx";
import { Expresion } from "../../componentes/mate.tsx";

// Distintas formas de animar; cambia según el ejercicio para que no suene a máquina
const ANIMOS = [
  "¡Uy, estuvo cerquita! Otra vez",
  "Buen intento. Míralo con calma",
  "Casi, casi. Tú puedes",
  "Así se aprende: probando. Va de nuevo",
];

export function PanelPista({ pista }: { pista: ResultadoRespuesta | null }) {
  if (!pista) return null;
  return (
    <div className="pista" role="status">
      <p><b>{ANIMOS[pista.orden % ANIMOS.length]}</b></p>
      {pista.pista && <p><Expresion texto={pista.pista} /></p>}
      {pista.causa && <p className="nota">Fíjate: {pista.causa.toLowerCase()}.</p>}
      <ApoyoSvg apoyo={pista.apoyo} />
    </div>
  );
}

export function TarjetaCorreccion({
  correccion,
  botonRef,
  onSiguiente,
  etiquetaFinal = "Siguiente",
  sinBoton = false,
  celebrar = false,
}: {
  correccion: ResultadoRespuesta;
  botonRef?: RefObject<HTMLButtonElement | null>;
  onSiguiente?: () => void;
  etiquetaFinal?: string;
  sinBoton?: boolean;
  celebrar?: boolean;
}) {
  const titulo =
    correccion.fase === "acierto"
      ? "¡Muy bien! ★"
      : correccion.fase === "refuerzo"
        ? correccion.correcta
          ? "¡Lo lograste sin ayuda! ★"
          : "Así se resolvía"
        : "Lo resolvemos paso a paso";

  const botonTexto =
    correccion.fase === "solucion"
      ? "Probar uno parecido sin ayuda"
      : etiquetaFinal;

  return (
    <div className={`leccion-feedback ${correccion.correcta ? "acierto" : "fallo"}`}>
      {celebrar && correccion.correcta && (
        <>
          <Confeti />
          <div className="celebracion">
            <ExploradorSvg expresion="feliz" tamano={96} />
          </div>
        </>
      )}
      <h1>{titulo}</h1>
      <p className="ejercicio"><Expresion texto={correccion.texto} /></p>
      {!correccion.correcta && (
        <>
          <p>
            Respondiste <Expresion texto={correccion.dada} />.
            {correccion.esperada && (
              <> La respuesta es <Expresion texto={correccion.esperada} />.</>
            )}
          </p>
          {correccion.pasos.length > 0 && (
            <ol className="pasos">
              {correccion.pasos.map((paso, i) => (
                <li key={i}><Expresion texto={paso} /></li>
              ))}
            </ol>
          )}
          {correccion.fase === "solucion" && (
            <>
              <ApoyoSvg apoyo={correccion.apoyo} />
              <p className="nota">{correccion.explicacion}</p>
            </>
          )}
        </>
      )}
      {!sinBoton && onSiguiente && (
        <div className="acciones">
          <button ref={botonRef} type="button" className="btn naranja" onClick={onSiguiente}>
            {botonTexto}
          </button>
        </div>
      )}
    </div>
  );
}
