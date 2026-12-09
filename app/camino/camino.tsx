"use client";

// Mi camino: todos los temas de 1° a 11°, nivel por nivel, como un camino que se va abriendo.
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Camino } from "../../lib/practica.ts";
import type { Etapa } from "../../lib/reglas.ts";
import { elegirTema } from "../acciones.ts";
import { sonar } from "../componentes/sonidos.tsx";

const CURVA = [0, 1, 1.5, 1, 0, -1, -1.5, -1];
const ICONO = { nuevo: "▶", "en curso": "⏳", practicado: "↻", logrado: "✓", dominado: "🏆" } as const;

export function CaminoVista({ camino, etapa, estudianteId }: { camino: Camino; etapa: Etapa; estudianteId: string }) {
  const mayor = etapa === "bachillerato" || etapa === "media";
  return (
    <>
      <section className="tarjeta camino-cabecera">
        <h1>{mayor ? "Mi camino" : "Mi camino de aventuras"}</h1>
        <p className="nota">
          {mayor
            ? `Vas en el nivel ${camino.actual}. Cada nivel se abre al dominar el 75 % de sus temas.`
            : `¡Estás en el nivel ${camino.actual}! Gana el 75 % de los temas para abrir el siguiente.`}
        </p>
        <progress className="meta" value={camino.dominados} max={Math.max(camino.total, 1)} aria-label="Temas dominados en total" />
        <p className="nota">{camino.dominados} de {camino.total} temas dominados</p>
        {!camino.hizoDiagnostico && (
          <div className="camino-elige">
            <p><strong>¿Cómo quieres empezar?</strong></p>
            <div className="camino-opciones">
              <a className="btn claro" href="#nivel-1">Desde cero, paso a paso</a>
              <Link className="btn naranja" href={`/diagnostico/${estudianteId}`}>Hacer el diagnóstico</Link>
            </div>
            <p className="nota">El diagnóstico abre los niveles que ya dominas y marca lo que conviene reforzar.</p>
          </div>
        )}
      </section>

      {camino.niveles.map((n) => (
        <section key={n.grado} id={`nivel-${n.grado}`} className={`tarjeta aventura nivel ${n.abierto ? "abierto" : "cerrado"} ${n.actual ? "actual" : ""} ${n.superado ? "superado" : ""}`}>
          <header className="nivel-cabecera">
            <h2>Nivel {n.grado}{n.propio && <span className="nota"> · mi curso</span>}</h2>
            <span className={`nivel-sello ${n.superado ? "ok" : n.actual ? "en-este" : "cerrado"}`}>
              {n.superado ? "★ Nivel superado" : n.actual ? "Nivel actual" : n.abierto ? "Abierto" : "Se abre al superar el anterior"}
            </span>
            <progress className="meta" value={n.dominados} max={Math.max(n.total, 1)} aria-label={`Avance del nivel ${n.grado}`} />
            <span className="nota">{n.dominados} de {n.total} temas</span>
          </header>
          <div className="mapa">
            <ol>
              {n.paradas.map((p, i) => (
                <li key={p.skill} style={{ "--curva": CURVA[i % CURVA.length] } as CSSProperties}>
                  {p.abierta ? (
                    <form action={elegirTema.bind(null, p.skill)}>
                      <button type="submit" className={`nodo ${p.dominado ? "dominado" : p.estado.replace(" ", "-")} ${p.siguiente ? "toca" : ""}`} onClick={() => sonar("pieza")}>
                        <span className="nodo-circulo" aria-hidden="true">{p.dominado ? ICONO.dominado : ICONO[p.estado]}</span>
                        <span className="nodo-nombre">{p.nombre}</span>
                        <span className="nodo-estado">{p.siguiente ? (mayor ? "Sigue este" : "¡Aquí vas!") : p.dominado ? "Dominado" : p.porReforzar ? "Por reforzar" : p.estado === "nuevo" ? "Nuevo" : "A medias"}</span>
                      </button>
                    </form>
                  ) : (
                    <div className="nodo bloqueado" aria-label={`${p.nombre}: bloqueado`}>
                      <span className="nodo-circulo" aria-hidden="true">🔒</span>
                      <span className="nodo-nombre">{p.nombre}</span>
                      <span className="nodo-estado">Bloqueado</span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}
    </>
  );
}
