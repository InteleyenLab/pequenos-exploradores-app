"use client";

// Sonidos propios hechos con el navegador: no hay archivos que descargar ni licencias.
import { useEffect, useState } from "react";

const CLAVE = "sonido";
let contexto: AudioContext | null = null;

const callado = () => {
  try {
    return localStorage.getItem(CLAVE) === "no";
  } catch {
    return false;
  }
};

// Los celulares solo dejan sonar después de un toque: se llama en el primero.
export function despertarSonido() {
  if (typeof AudioContext === "undefined") return;
  contexto ??= new AudioContext();
  if (contexto.state === "suspended") void contexto.resume();
}

// [frecuencia, inicio en segundos, duración]
type Nota = [number, number, number];
const SONIDOS = {
  acierto: { onda: "triangle", notas: [[659, 0, .12], [988, .1, .22]] },
  casi: { onda: "sine", notas: [[330, 0, .14], [277, .13, .22]] },
  salto: { onda: "sine", notas: [[440, 0, .07], [587, .06, .07], [880, .12, .12]] },
  pieza: { onda: "triangle", notas: [[740, 0, .07]] },
  logro: { onda: "triangle", notas: [[523, 0, .13], [659, .12, .13], [784, .24, .13], [1047, .36, .4], [784, .36, .4]] },
} satisfies Record<string, { onda: OscillatorType; notas: Nota[] }>;

export function sonar(cual: keyof typeof SONIDOS) {
  if (!contexto || contexto.state !== "running" || callado()) return;
  const { onda, notas } = SONIDOS[cual];
  for (const [frecuencia, inicio, duracion] of notas as Nota[]) {
    const t = contexto.currentTime + inicio;
    const nota = contexto.createOscillator();
    const volumen = contexto.createGain();
    nota.type = onda;
    nota.frequency.value = frecuencia;
    volumen.gain.setValueAtTime(0.0001, t);
    volumen.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
    volumen.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    nota.connect(volumen).connect(contexto.destination);
    nota.start(t);
    nota.stop(t + duracion + 0.02);
  }
}

export function BotonSonido() {
  const [activo, setActivo] = useState(true);
  useEffect(() => setActivo(!callado()), []);
  return (
    <button
      type="button"
      className="juego-salir juego-sonido"
      aria-label="Sonido"
      aria-pressed={activo}
      onClick={() => {
        try {
          localStorage.setItem(CLAVE, activo ? "no" : "si");
        } catch {}
        setActivo(!activo);
        if (!activo) {
          despertarSonido();
          setTimeout(() => sonar("acierto"), 60);
        }
      }}
    >
      {activo ? "🔊" : "🔇"}
    </button>
  );
}
