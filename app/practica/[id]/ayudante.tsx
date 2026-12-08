"use client";

// Botón de ayuda dentro del reto. Se ofrece solo si la persona se demora o ya se equivocó.
// Todo se elige tocando: no hay texto libre, así no salen datos de menores.
import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import type { PedidoAyuda, RespuestaAyuda } from "../../../lib/practica.ts";
import { AYUDAS, type Ayuda } from "../../../lib/reglas.ts";
import { pedirAyuda } from "../../acciones.ts";
import { ExploradorSvg } from "../../componentes/explorador.tsx";
import { Expresion } from "../../componentes/mate.tsx";

const ESPERA = 20_000;

export function Ayudante({ tareaId, conIA, fallo }: { tareaId: string; conIA: boolean; fallo: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [tarda, setTarda] = useState(false);
  const [respuesta, setRespuesta] = useState<RespuestaAyuda | null>(null);
  const [pensando, empezar] = useTransition();

  useEffect(() => {
    const t = setTimeout(() => setTarda(true), ESPERA);
    return () => clearTimeout(t);
  }, []);

  const pedir = (pedido: PedidoAyuda) =>
    empezar(async () => {
      setRespuesta(await pedirAyuda(tareaId, pedido).catch(() => ({ aviso: "No hay conexión. Intenta de nuevo." })));
    });

  const abrir = () => {
    setAbierto(true);
    // Si acaba de fallar no hay que preguntarle qué necesita: se le habla de lo que respondió
    if (fallo && conIA && !respuesta) pedir("pista");
  };

  const opciones: [PedidoAyuda, string][] = [
    ...(conIA ? (Object.keys(AYUDAS) as Ayuda[]).map((a): [PedidoAyuda, string] => [a, AYUDAS[a]]) : []),
    ["parecido", "Muéstrame uno parecido"],
  ];
  const llama = fallo || tarda;
  const saludo = pensando
    ? "A ver, déjame pensar…"
    : respuesta
      ? "Mira esto:"
      : tarda
        ? "Este está bueno, ¿cierto? ¿Cómo te ayudo?"
        : "¡Aquí estoy! ¿Qué necesitas?";

  return (
    <>
      <button type="button" className={`ayuda-boton ${llama ? "llama" : ""}`} onClick={abrir} aria-haspopup="dialog">
        🙋 {llama ? "¿Te doy una mano?" : "Ayuda"}
      </button>
      {/* La hoja se dibuja al final de la página para que ningún botón de abajo la tape */}
      {abierto && createPortal(
        <div className="ayuda-hoja" role="dialog" aria-label="Ayuda" onKeyDown={(e) => e.key === "Escape" && setAbierto(false)}>
          <div className="ayuda-cabeza">
            <span className="ayuda-explo" aria-hidden="true"><ExploradorSvg /></span>
            <p><b>{saludo}</b></p>
            <button type="button" className="ayuda-cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar ayuda" autoFocus>✕</button>
          </div>
          <div className="ayuda-dicho" aria-live="polite">
            {!pensando && respuesta && ("aviso" in respuesta ? (
              <p>{respuesta.aviso}</p>
            ) : (
              <>
                <p><Expresion texto={respuesta.texto} /></p>
                {respuesta.ejemplo && (
                  <>
                    <p className="ayuda-ejemplo"><Expresion texto={respuesta.ejemplo.ejercicio} /></p>
                    <ul>{respuesta.ejemplo.pasos.map((paso, i) => <li key={i}><Expresion texto={paso} /></li>)}</ul>
                  </>
                )}
                {respuesta.deIA && <p className="nota">Respuesta de una inteligencia artificial: puede equivocarse.</p>}
              </>
            ))}
          </div>
          <div className="ayuda-opciones">
            {opciones.map(([pedido, texto]) => (
              <button key={pedido} type="button" onClick={() => pedir(pedido)} disabled={pensando}>{texto}</button>
            ))}
            <button type="button" className="volver" onClick={() => setAbierto(false)}>¡Ya entendí! 💪</button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
