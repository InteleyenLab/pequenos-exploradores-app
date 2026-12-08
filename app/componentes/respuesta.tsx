"use client";

// Las formas de responder: tocar una opción, armar el número o moverse en la recta.
// Ninguna abre el teclado del celular. En computador también sirve el teclado físico.
import { useEffect, useRef } from "react";
import type { Formato } from "../../lib/formatos.ts";
import { Expresion } from "./mate.tsx";
import { sonar } from "./sonidos.tsx";

export function Respuesta({
  formato,
  valor,
  cambiar,
  desactivado,
}: {
  formato: Formato;
  valor: string;
  cambiar: (v: string) => void;
  desactivado?: boolean;
}) {
  if (formato.tipo === "opciones") {
    return <Opciones opciones={formato.opciones} valor={valor} cambiar={cambiar} desactivado={desactivado} />;
  }
  if (formato.tipo === "recta") {
    return <Recta min={formato.min} max={formato.max} valor={valor} cambiar={cambiar} desactivado={desactivado} />;
  }
  return <Teclado valor={valor} cambiar={cambiar} desactivado={desactivado} />;
}

type Control = { valor: string; cambiar: (v: string) => void; desactivado?: boolean };

// Escucha el teclado físico sin robarle las teclas a los botones
function useTeclaFisica(alPulsar: (e: KeyboardEvent) => void) {
  const ultimo = useRef(alPulsar);
  useEffect(() => {
    ultimo.current = alPulsar;
  });
  useEffect(() => {
    const oir = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) ultimo.current(e);
    };
    window.addEventListener("keydown", oir);
    return () => window.removeEventListener("keydown", oir);
  }, []);
}

function Opciones({ opciones, valor, cambiar, desactivado }: Control & { opciones: string[] }) {
  const elegir = (o: string) => {
    sonar("pieza");
    cambiar(o);
  };
  useTeclaFisica((e) => {
    const i = Number(e.key) - 1;
    if (!desactivado && opciones[i] !== undefined) elegir(opciones[i]);
  });
  return (
    <div className="opciones" role="radiogroup" aria-label="Elige tu respuesta">
      {opciones.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={valor === o}
          className="opcion"
          disabled={desactivado}
          onClick={() => elegir(o)}
        >
          <Expresion texto={o} />
        </button>
      ))}
    </div>
  );
}

const FILAS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", "0", "borrar", "/", ",", "espacio"];
const NOMBRES: Record<string, string> = { "-": "Signo menos", "/": "Raya de fracción", ",": "Coma decimal", espacio: "Espacio, para números mixtos", borrar: "Borrar" };
const CARAS: Record<string, string> = { "-": "−", "/": "a/b", ",": ",", espacio: "␣", borrar: "⌫" };

function Teclado({ valor, cambiar, desactivado }: Control) {
  const pulsar = (t: string) => {
    if (t === "borrar") {
      sonar("quitar");
      cambiar(valor.slice(0, -1));
    } else if (valor.length < 12) {
      sonar("toque");
      cambiar(valor + (t === "espacio" ? " " : t));
    }
  };
  useTeclaFisica((e) => {
    if (desactivado) return;
    if (e.key === "Backspace") pulsar("borrar");
    else if (e.key === " ") {
      e.preventDefault();
      pulsar("espacio");
    } else if (/^[0-9,/-]$/.test(e.key)) pulsar(e.key);
    else if (e.key === ".") pulsar(",");
  });
  return (
    <div className="teclado">
      <output className="teclado-pantalla" aria-live="polite" aria-label="Tu respuesta">
        {valor ? valor.replace("-", "−") : <span className="teclado-vacio">Toca los números</span>}
      </output>
      <div className="teclado-teclas">
        {FILAS.map((t) => (
          <button
            key={t}
            type="button"
            className={/^[0-9]$/.test(t) ? "tecla" : "tecla signo"}
            aria-label={NOMBRES[t] ?? t}
            disabled={desactivado}
            onClick={() => pulsar(t)}
          >
            {CARAS[t] ?? t}
          </button>
        ))}
      </div>
    </div>
  );
}

function Recta({ min, max, valor, cambiar, desactivado }: Control & { min: number; max: number }) {
  const actual = valor === "" ? null : Number(valor);
  const inicio = Math.max(min, 0);
  const mover = (a: number) => {
    const nuevo = Math.min(max, Math.max(min, a));
    sonar("toque");
    cambiar(String(nuevo));
  };
  const sitio = ((actual ?? inicio) - min) / (max - min);
  return (
    <div className="recta">
      <output className="recta-valor" aria-live="polite">{actual === null ? "?" : String(actual).replace("-", "−")}</output>
      <div className="recta-pista">
        <span className="recta-viajero" style={{ left: `${sitio * 100}%` }} aria-hidden="true">🐸</span>
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={actual ?? inicio}
          disabled={desactivado}
          aria-label="Mueve hasta tu respuesta"
          onChange={(e) => mover(Number(e.target.value))}
        />
        <div className="recta-marcas" aria-hidden="true">
          <span>{min}</span>
          <span>{(min + max) / 2}</span>
          <span>{max}</span>
        </div>
      </div>
      <div className="recta-botones">
        <button type="button" className="tecla" aria-label="Un paso atrás" disabled={desactivado} onClick={() => mover((actual ?? inicio) - 1)}>−1</button>
        <button type="button" className="tecla" aria-label="Un paso adelante" disabled={desactivado} onClick={() => mover((actual ?? inicio) + 1)}>+1</button>
      </div>
    </div>
  );
}
