"use client";

// El grafo dibujado: grados de izquierda a derecha y un carril por cada pensamiento.
// Al tocar un tema se encienden todos los que hay que saber antes.
import { useState } from "react";
import { baseDe, dominioDe, HILOS, hiloDe, PREREQUISITOS, type Hilo, type Mapa } from "../../lib/grafo.ts";
import { GRADO_DE, SKILLS, type SkillId } from "../../lib/motor.ts";
import "./grafo.css";

const COL = 150, ANCHO = 132, ALTO = 54, FILA = 62, TITULO = 30;
const TEMAS = Object.keys(PREREQUISITOS) as SkillId[];

// Las posiciones no cambian: se calculan una vez
const lugar = new Map<SkillId, { x: number; y: number }>();
const carriles: { hilo: Hilo; y: number; alto: number }[] = [];
let abajo = TITULO;
for (const hilo of Object.keys(HILOS) as Hilo[]) {
  const porGrado = new Map<number, number>();
  let filas = 1;
  for (const s of TEMAS.filter((t) => hiloDe(t) === hilo)) {
    const g = GRADO_DE[s];
    const i = porGrado.get(g) ?? 0;
    porGrado.set(g, i + 1);
    filas = Math.max(filas, i + 1);
    lugar.set(s, { x: (g - 1) * COL, y: abajo + 22 + i * FILA });
  }
  const alto = 22 + filas * FILA;
  carriles.push({ hilo, y: abajo, alto });
  abajo += alto;
}
const ANCHO_TOTAL = 11 * COL;

export function Grafo({ mapa }: { mapa?: Mapa }) {
  const [elegido, setElegido] = useState<SkillId | null>(null);
  const encendidos = elegido ? new Set<SkillId>([elegido, ...baseDe(elegido)]) : null;
  const dominio = (s: SkillId) => (mapa ? dominioDe(mapa, s) : "");

  return (
    <div className="grafo">
      <p className="grafo-aviso" aria-live="polite">
        {elegido
          ? PREREQUISITOS[elegido].length
            ? <><strong>{SKILLS[elegido].nombre}</strong> necesita antes: {PREREQUISITOS[elegido].map((r) => SKILLS[r].nombre).join(" · ")}</>
            : <><strong>{SKILLS[elegido].nombre}</strong> es un punto de partida.</>
          : "Toca un tema y mira todo lo que se apoya debajo. Desliza para ver más grados."}
      </p>
      <div className="grafo-rollo">
        <div className="grafo-lienzo" style={{ width: ANCHO_TOTAL, height: abajo }}>
          {Array.from({ length: 11 }, (_, i) => (
            <span key={i} className="grafo-grado" style={{ left: i * COL, width: ANCHO }}>{i + 1}°</span>
          ))}
          {carriles.map((c) => (
            <div key={c.hilo} className={`grafo-carril ${c.hilo}`} style={{ top: c.y, height: c.alto }}>
              <span>{HILOS[c.hilo]}</span>
            </div>
          ))}
          <svg width={ANCHO_TOTAL} height={abajo} aria-hidden="true">
            {TEMAS.flatMap((s) =>
              PREREQUISITOS[s].map((r) => {
                const a = lugar.get(r)!, b = lugar.get(s)!;
                // Dentro del mismo grado la línea baja o sube por el costado
                const mismo = a.x === b.x;
                const x1 = a.x + ANCHO, y1 = a.y + ALTO / 2, x2 = mismo ? b.x + ANCHO : b.x, y2 = b.y + ALTO / 2;
                const tiro = mismo ? 22 : Math.max(18, (x2 - x1) / 2);
                const luz = encendidos?.has(s) && encendidos.has(r);
                return (
                  <path
                    key={`${r}-${s}`}
                    className={luz ? "luz" : encendidos ? "tenue" : ""}
                    d={`M${x1},${y1} C${x1 + tiro},${y1} ${x2 + (mismo ? tiro : -tiro)},${y2} ${x2},${y2}`}
                  />
                );
              }),
            )}
          </svg>
          {TEMAS.map((s) => (
            <button
              key={s}
              type="button"
              className={`grafo-tema ${hiloDe(s)} ${dominio(s)} ${encendidos && !encendidos.has(s) ? "tenue" : ""}`}
              style={{ left: lugar.get(s)!.x, top: lugar.get(s)!.y, width: ANCHO, height: ALTO }}
              aria-pressed={elegido === s}
              onClick={() => setElegido(elegido === s ? null : s)}
            >
              {mapa && <span aria-label={{ si: "Lo sabe", no: "Por reforzar", nose: "Sin comprobar" }[dominioDe(mapa, s)]}>{{ si: "✓ ", no: "✗ ", nose: "" }[dominioDe(mapa, s)]}</span>}
              {SKILLS[s].nombre}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
