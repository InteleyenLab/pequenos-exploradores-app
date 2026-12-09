"use client";

// Mapa de los temas de matemáticas: filas = los cinco pensamientos, columnas = grados.
// En la página se ve el resumen; al tocarlo se abre una ventana con todos los temas y sus conexiones.
import { useRef, useState } from "react";
import { baseDe, HILOS, hiloDe, PREREQUISITOS, type Hilo } from "../../../lib/grafo.ts";
import { GRADO_DE, SKILLS, type SkillId } from "../../../lib/motor.ts";

const TEMAS = Object.keys(PREREQUISITOS) as SkillId[];
const GRADOS = Array.from({ length: 11 }, (_, i) => i + 1);
const RAMAS = Object.keys(HILOS) as Hilo[];
const nombre = (s: SkillId) => SKILLS[s].nombre;
const temasDe = (rama: Hilo, grado: number) => TEMAS.filter((s) => hiloDe(s) === rama && GRADO_DE[s] === grado);
const ABRE = (s: SkillId) => TEMAS.filter((t) => PREREQUISITOS[t].includes(s));

export function MapaTemas() {
  const ventana = useRef<HTMLDialogElement>(null);
  const desliza = useRef<HTMLDivElement>(null);
  const [elegido, setElegido] = useState<SkillId | null>(null);
  const [rama, setRama] = useState<Hilo | "todas">("todas");

  const directos = elegido ? PREREQUISITOS[elegido] : [];
  const base = elegido ? baseDe(elegido) : [];
  const abre = elegido ? ABRE(elegido) : [];
  const estado = (s: SkillId) => {
    if (!elegido) return "";
    if (s === elegido) return "es-elegido";
    if (directos.includes(s)) return "es-previo";
    if (base.includes(s)) return "es-base";
    if (abre.includes(s)) return "es-abre";
    return "es-lejos";
  };

  return (
    <>
      <button type="button" className="mapa-resumen" onClick={() => ventana.current?.showModal()} aria-label="Abrir el mapa completo de matemáticas">
        <div className="mapa-tabla" role="img" aria-label={`Resumen: ${TEMAS.length} temas repartidos en cinco pensamientos y once grados`}>
          <span className="mapa-esq" />
          {GRADOS.map((g) => <span key={g} className="mapa-col">{g}°</span>)}
          {RAMAS.map((r) => (
            <div key={r} className="mapa-fila">
              <span className="mapa-rama">{HILOS[r]}</span>
              {GRADOS.map((g) => {
                const n = temasDe(r, g).length;
                return <span key={g} className={n ? "mapa-celda con" : "mapa-celda"} style={n ? { opacity: 0.45 + Math.min(n, 5) * 0.11 } : undefined}>{n || ""}</span>;
              })}
            </div>
          ))}
        </div>
        <span className="mapa-abrir">Abrir el mapa completo <i aria-hidden="true">⤢</i></span>
      </button>

      <dialog ref={ventana} className="mapa-ventana" onClick={(e) => { if (e.target === ventana.current) ventana.current?.close(); }}>
        <div className="mapa-cuerpo">
          <header className="mapa-cab">
            <div>
              <h3>Mapa de las matemáticas, de 1° a 11°</h3>
              <p>Toca un tema para ver qué necesitas saber antes y qué te abre después.</p>
            </div>
            <button type="button" className="mapa-cerrar" onClick={() => ventana.current?.close()} aria-label="Cerrar el mapa">✕</button>
          </header>

          <div className="mapa-filtros" role="group" aria-label="Filtrar por pensamiento">
            <button type="button" className={rama === "todas" ? "on" : ""} onClick={() => setRama("todas")}>Todos</button>
            {RAMAS.map((r) => <button key={r} type="button" className={rama === r ? "on" : ""} onClick={() => setRama(r)}>{HILOS[r]}</button>)}
            <button type="button" className="mapa-ir" onClick={() => desliza.current?.scrollTo({ left: 99999, behavior: "smooth" })}>Ver 10° y 11° →</button>
          </div>

          <ul className="mapa-leyenda" aria-label="Cómo leer los colores">
            <li><i className="k k-el" />Tema elegido</li>
            <li><i className="k k-pre" />Lo que necesitas antes</li>
            <li><i className="k k-abre" />Lo que abre después</li>
          </ul>

          <div className="mapa-scroll" ref={desliza}>
            <div className="mapa-grande">
              <span className="mapa-esq" />
              {GRADOS.map((g) => <span key={g} className="mapa-col">{g}°</span>)}
              {RAMAS.filter((r) => rama === "todas" || r === rama).map((r) => (
                <div key={r} className="mapa-fila">
                  <span className="mapa-rama">{HILOS[r]}</span>
                  {GRADOS.map((g) => (
                    <div key={g} className="mapa-hueco">
                      {temasDe(r, g).map((s) => (
                        <button key={s} type="button" className={`chip ${estado(s)}`} onClick={() => setElegido(elegido === s ? null : s)} aria-pressed={elegido === s}>{nombre(s)}</button>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <p className="mapa-nota">En 10° y 11° el trabajo se concentra en álgebra y funciones, trigonometría, geometría analítica, estadística y cálculo; por eso no hay temas nuevos de numérico ni de medición.</p>
          <footer className="mapa-pie" aria-live="polite">
            {elegido ? (
              <>
                <p><strong>{nombre(elegido)}</strong> · {GRADO_DE[elegido]}° · {HILOS[hiloDe(elegido)]}</p>
                <p>Antes: {directos.length ? directos.map(nombre).join(", ") : "no necesita otro tema."}</p>
                <p>Después abre: {abre.length ? abre.map(nombre).join(", ") : "es un tema final."}</p>
              </>
            ) : (
              <p>Cada tema se apoya en otros. Si un estudiante se traba, la plataforma baja por este mapa hasta encontrar el escalón que falta.</p>
            )}
          </footer>
        </div>
      </dialog>
    </>
  );
}
