"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import type { InfoLeccion } from "../../../lib/aprende.ts";
import { ExploradorSvg } from "../../componentes/explorador.tsx";
import "./aprende.css";

export function MarcoLeccion({
  leccion,
  paso,
  claveScroll,
  estrellas,
  totalEstrellas = 3,
  expresionGuia = "saludo",
  guia,
  puedeAvanzar,
  textoSiguiente,
  onAtras,
  onSiguiente,
  siguienteLeccion,
  children,
}: {
  leccion: InfoLeccion;
  paso: number;
  claveScroll?: string | number;
  estrellas: number;
  totalEstrellas?: number;
  expresionGuia?: "saludo" | "pensando" | "feliz";
  guia: ReactNode;
  puedeAvanzar: boolean;
  textoSiguiente: string;
  onAtras: () => void;
  onSiguiente: () => void;
  siguienteLeccion?: InfoLeccion;
  children: ReactNode;
}) {
  const cuerpoRef = useRef<HTMLDivElement>(null);
  const guiaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cuerpoRef.current?.scrollTo({ top: 0, behavior: "instant" });
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [paso, claveScroll]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function escuchar() {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !guiaRef.current) return;
    const clon = guiaRef.current.cloneNode(true) as HTMLElement;
    clon.querySelectorAll<HTMLElement>("[data-voz]").forEach((el) => {
      el.textContent = ` ${el.dataset.voz ?? ""} `;
    });
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clon.textContent ?? "");
    u.lang = "es-CO";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  const enLogro = paso >= leccion.estaciones.length;

  return (
    <div className="leccion-libre">
      <header className="aprende-top">
        <div className="aprende-top-fila">
          <Link className="aprende-salir" href="/explorar">← Volver</Link>
          <span className="aprende-titulo">{leccion.titulo}</span>
          <span className="aprende-estrellas" aria-label={`Estrellas ganadas: ${estrellas} de ${totalEstrellas}`}>
            {"★".repeat(estrellas) + "☆".repeat(Math.max(0, totalEstrellas - estrellas))}
          </span>
        </div>
        <nav className="aprende-pasos" aria-label="Pasos de la lección">
          {leccion.estaciones.map((nombre, i) => (
            <div
              key={nombre}
              className={`aprende-paso ${i < paso ? "hecho" : i === paso ? "ahora" : ""}`}
              aria-current={i === paso ? "step" : undefined}
            >
              {nombre}
            </div>
          ))}
        </nav>
      </header>

      <div className="aprende-cuerpo" ref={cuerpoRef}>
        <div className="aprende-guia">
          <ExploradorSvg expresion={expresionGuia} tamano={46} />
          <div className="aprende-guia-txt" ref={guiaRef} aria-live="polite">
            {guia}
          </div>
          <button type="button" className="aprende-voz" onClick={escuchar} title="Escuchar explicación" aria-label="Escuchar explicación">
            Escuchar
          </button>
        </div>

        <main className="aprende-escenario">
          {enLogro ? (
            <div className="ap-logro">
              <ExploradorSvg expresion="feliz" tamano={108} />
              <div className="ap-logro-estrellas" aria-label={`${estrellas} de ${totalEstrellas} estrellas`}>
                {estrellas > 0 ? "★".repeat(estrellas) : "☆"}
              </div>
              <p>
                <strong>¿Para qué te sirve?</strong>
                <br />
                {leccion.paraQueSirve}
              </p>
              <div className="ap-logro-acciones">
                {siguienteLeccion && (
                  <Link className="ap-btn naranja" href={`/explorar/lecciones/${siguienteLeccion.slug}`}>
                    Siguiente: {siguienteLeccion.titulo}
                  </Link>
                )}
                <Link className="ap-btn claro" href="/explorar">
                  Ver todas las lecciones
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      <footer className="aprende-pie">
        <button type="button" className="ap-btn claro" onClick={onAtras} disabled={paso === 0}>
          Atrás
        </button>
        <button
          type="button"
          className={`ap-btn ap-btn-principal ${puedeAvanzar ? "naranja" : ""}`}
          onClick={onSiguiente}
          disabled={!puedeAvanzar}
        >
          {textoSiguiente}
        </button>
      </footer>
    </div>
  );
}
