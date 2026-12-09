"use client";

// Sonidos propios hechos con el navegador: no hay archivos que descargar ni licencias.
// Cada edad suena distinto: marimba y aplausos para los pequeños, casi solo toques discretos en media.
import { useEffect, useState } from "react";
import type { Etapa } from "../../lib/reglas.ts";

const CLAVE = "sonido";
let contexto: AudioContext | null = null;
let ruidoBase: AudioBuffer | null = null;
let etapa: Etapa = "primaria";

const callado = () => {
  try {
    return localStorage.getItem(CLAVE) === "no";
  } catch {
    return false;
  }
};

export const sonidoActivo = () => !callado();
export function ponerSonido(activo: boolean) {
  try {
    localStorage.setItem(CLAVE, activo ? "si" : "no");
  } catch {}
  if (activo) {
    despertarSonido();
    setTimeout(() => sonar("acierto"), 60);
  }
}

// Los celulares solo dejan sonar después de un toque: se llama en el primero.
export function despertarSonido() {
  if (typeof AudioContext === "undefined") return;
  contexto ??= new AudioContext();
  if (contexto.state === "suspended") void contexto.resume();
}

export type Suceso =
  | "toque" | "pieza" | "quitar" | "acierto" | "combo" | "error" | "pista"
  | "pareja" | "salto" | "logro" | "nivel" | "aplauso";

// [frecuencia, inicio, duración, volumen opcional, frecuencia final opcional, onda distinta opcional]
type Nota = [number, number, number, number?, number?, OscillatorType?];
type Voz = { onda: OscillatorType; notas: Nota[]; aplauso?: [inicio: number, duracion: number, palmas: number] };

const PRIMARIA: Record<Suceso, Voz> = {
  toque: { onda: "triangle", notas: [[620, 0, .05, .1]] },
  pieza: { onda: "triangle", notas: [[740, 0, .08], [1110, .03, .07, .08]] },
  quitar: { onda: "triangle", notas: [[520, 0, .08, .1, 330]] },
  acierto: { onda: "triangle", notas: [[659, 0, .11], [880, .09, .11], [1319, .18, .28]] },
  combo: { onda: "triangle", notas: [[784, 0, .09], [988, .08, .09], [1175, .16, .09], [1568, .24, .35]], aplauso: [.2, .8, 22] },
  error: { onda: "sine", notas: [[392, 0, .16, .18, 311], [294, .15, .3, .18, 196]] },
  pista: { onda: "sine", notas: [[523, 0, .12, .12], [698, .1, .2, .12]] },
  pareja: { onda: "triangle", notas: [[880, 0, .08], [1319, .07, .16]] },
  salto: { onda: "sine", notas: [[392, 0, .18, .14, 988]] },
  logro: {
    onda: "triangle",
    notas: [[523, 0, .14], [659, .13, .14], [784, .26, .14], [1047, .39, .18], [784, .56, .1], [1047, .66, .55], [659, .66, .55, .1], [1319, .66, .55, .08]],
    aplauso: [.55, 2, 70],
  },
  nivel: { onda: "square", notas: [[523, 0, .09, .07], [659, .08, .09, .07], [784, .16, .09, .07], [1047, .24, .09, .07], [1319, .32, .09, .07], [1568, .4, .4, .07]], aplauso: [.4, 1.4, 45] },
  aplauso: { onda: "sine", notas: [], aplauso: [0, 1.6, 55] },
};

// Cada etapa parte de la de primaria y cambia lo que la hace sentir de su edad
const VOCES: Record<Etapa, Record<Suceso, Voz>> = {
  primaria: PRIMARIA,
  peques: {
    ...PRIMARIA,
    toque: { onda: "sine", notas: [[880, 0, .09, .14, 1320]] },
    acierto: { onda: "sine", notas: [[784, 0, .12], [988, .1, .12], [1319, .2, .12], [1568, .3, .35]], aplauso: [.25, .7, 18] },
    // "Boing" suave: avisa sin regañar
    error: { onda: "sine", notas: [[260, 0, .18, .16, 420], [420, .17, .25, .14, 250]] },
    salto: { onda: "sine", notas: [[300, 0, .28, .14, 1200]] },
    logro: { ...PRIMARIA.logro, aplauso: [.4, 2.6, 110] },
  },
  bachillerato: {
    ...PRIMARIA,
    toque: { onda: "sine", notas: [[520, 0, .035, .09]] },
    pieza: { onda: "sine", notas: [[660, 0, .05, .11]] },
    quitar: { onda: "sine", notas: [[440, 0, .05, .08]] },
    acierto: { onda: "sine", notas: [[587, 0, .09], [880, .08, .2]] },
    combo: { onda: "sawtooth", notas: [[440, 0, .07, .06], [554, .06, .07, .06], [659, .12, .07, .06], [880, .18, .3, .07]] },
    error: { onda: "sawtooth", notas: [[180, 0, .12, .08], [150, .11, .2, .08]] },
    pista: { onda: "sine", notas: [[440, 0, .1, .1], [554, .09, .14, .1]] },
    salto: { onda: "sine", notas: [[330, 0, .12, .09, 660]] },
    logro: { onda: "sawtooth", notas: [[392, 0, .12, .07], [523, .11, .12, .07], [659, .22, .12, .07], [784, .33, .45, .08], [523, .33, .45, .05]], aplauso: [.35, 1.2, 30] },
    nivel: { onda: "square", notas: [[330, 0, .08, .05], [440, .07, .08, .05], [660, .14, .3, .06]], aplauso: [.2, .8, 20] },
  },
  media: {
    ...PRIMARIA,
    toque: { onda: "sine", notas: [[440, 0, .025, .05]] },
    pieza: { onda: "sine", notas: [[520, 0, .03, .06]] },
    quitar: { onda: "sine", notas: [[390, 0, .03, .05]] },
    acierto: { onda: "sine", notas: [[698, 0, .07, .1], [1047, .06, .14, .08]] },
    combo: { onda: "sine", notas: [[698, 0, .06, .1], [880, .05, .06, .1], [1175, .1, .18, .09]] },
    error: { onda: "sine", notas: [[220, 0, .16, .11]] },
    pista: { onda: "sine", notas: [[494, 0, .12, .07]] },
    pareja: { onda: "sine", notas: [[880, 0, .1, .08]] },
    salto: { onda: "sine", notas: [[392, 0, .07, .05]] },
    logro: { onda: "sine", notas: [[523, 0, .5, .08], [659, .06, .5, .07], [784, .12, .6, .07], [1047, .18, .7, .05]] },
    nivel: { onda: "sine", notas: [[587, 0, .3, .08], [880, .1, .45, .07]] },
    aplauso: { onda: "sine", notas: [], aplauso: [0, .7, 14] },
  },
};

// Variantes con el aire de los sonidos de moda, hechas aquí: golpe grave, bocina, "wow" y trombón triste.
// Suenan al azar junto a la voz de siempre, para que no canse.
const BOOM: Voz = { onda: "sine", notas: [[160, 0, .9, .5, 38], [90, 0, .5, .3, 40, "triangle"]] };
const BOCINA: Voz = {
  onda: "sawtooth",
  notas: [0, .16, .32].flatMap((t, i): Nota[] => [[466, t, i === 2 ? .55 : .11, .07], [587, t, i === 2 ? .55 : .11, .05], [698, t, i === 2 ? .55 : .11, .04]]),
};
const WOW: Voz = { onda: "triangle", notas: [[330, 0, .22, .16, 990], [990, .21, .4, .16, 660], [1976, .24, .18, .05], [2637, .34, .22, .04]], aplauso: [.3, .7, 16] };
const TACHAN: Voz = { onda: "triangle", notas: [[523, 0, .1], [523, .12, .08], [784, .22, .6], [1047, .22, .6, .1], [659, .22, .6, .1]], aplauso: [.25, 1.2, 35] };
const TROMBON: Voz = { onda: "sawtooth", notas: [[311, 0, .2, .07, 294], [277, .22, .2, .07, 262], [247, .44, .55, .08, 175]] };
const BURBUJA: Voz = { onda: "sine", notas: [[300, 0, .09, .2, 900], [450, .1, .09, .18, 1350]] };

const VARIANTES: Record<Etapa, Partial<Record<Suceso, Voz[]>>> = {
  peques: { acierto: [BURBUJA, WOW], combo: [WOW, TACHAN], logro: [TACHAN] },
  primaria: { acierto: [WOW, BURBUJA], combo: [BOCINA, WOW, BOOM], error: [TROMBON], logro: [TACHAN], nivel: [BOCINA] },
  bachillerato: { acierto: [WOW], combo: [BOOM, BOCINA], error: [TROMBON, BOOM], logro: [BOCINA, TACHAN], nivel: [BOCINA] },
  media: { combo: [BOOM], logro: [TACHAN] },
};

export function usarEtapa(nueva: Etapa) {
  etapa = nueva;
}

// Aplausos: muchas palmadas cortas de ruido, repartidas de forma desigual
function aplaudir(ctx: AudioContext, inicio: number, duracion: number, palmas: number) {
  if (!ruidoBase) {
    ruidoBase = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
    const datos = ruidoBase.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
  }
  for (let i = 0; i < palmas; i++) {
    const t = ctx.currentTime + inicio + Math.random() * duracion;
    const fuente = ctx.createBufferSource();
    fuente.buffer = ruidoBase;
    const filtro = ctx.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.value = 900 + Math.random() * 1600;
    filtro.Q.value = 0.9;
    const volumen = ctx.createGain();
    const caida = 1 - ((t - ctx.currentTime - inicio) / duracion) * 0.6;
    volumen.gain.setValueAtTime(0.16 * caida, t);
    volumen.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    fuente.connect(filtro).connect(volumen).connect(ctx.destination);
    fuente.start(t);
    fuente.stop(t + 0.09);
  }
}

export function sonar(cual: Suceso) {
  if (!contexto || contexto.state !== "running" || callado()) return;
  const opciones = [VOCES[etapa][cual], ...(VARIANTES[etapa][cual] ?? [])];
  const { onda, notas, aplauso } = opciones[Math.floor(Math.random() * opciones.length)];
  for (const [frecuencia, inicio, duracion, fuerza = 0.18, final, propia] of notas) {
    const t = contexto.currentTime + inicio;
    const nota = contexto.createOscillator();
    const volumen = contexto.createGain();
    nota.type = propia ?? onda;
    nota.frequency.setValueAtTime(frecuencia, t);
    if (final) nota.frequency.exponentialRampToValueAtTime(final, t + duracion);
    volumen.gain.setValueAtTime(0.0001, t);
    volumen.gain.exponentialRampToValueAtTime(fuerza, t + 0.012);
    volumen.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    nota.connect(volumen).connect(contexto.destination);
    nota.start(t);
    nota.stop(t + duracion + 0.02);
  }
  if (aplauso) aplaudir(contexto, ...aplauso);
  // En los teléfonos que lo permiten, un golpecito acompaña al resultado
  if (cual === "error") navigator.vibrate?.([30, 40, 30]);
  else if (cual === "acierto" || cual === "combo") navigator.vibrate?.(25);
}

// Envuelve una pantalla de estudiante: elige las voces de su edad y activa el audio al primer toque.
export function Sonoro({ etapa: nueva, children, className, color }: { etapa: Etapa; children: React.ReactNode; className?: string; color?: string | null }) {
  useEffect(() => usarEtapa(nueva), [nueva]);
  return (
    <div className={className} data-etapa={nueva} data-color={color ?? undefined} data-nivel={nueva === "bachillerato" || nueva === "media" ? "bachillerato" : "primaria"} onPointerDownCapture={despertarSonido} onKeyDownCapture={despertarSonido}>
      {children}
    </div>
  );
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
