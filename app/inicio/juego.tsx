"use client";

// La parte de juego del inicio del estudiante: nivel, meta del día, mapa de temas y logros.
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { PREREQUISITOS } from "../../lib/grafo.ts";
import type { Juego, Tema } from "../../lib/practica.ts";
import { COLORES, type Etapa } from "../../lib/reglas.ts";
import { elegirColor, elegirTema } from "../acciones.ts";
import { Confeti } from "../componentes/fiesta.tsx";
import { BotonSonido, sonar } from "../componentes/sonidos.tsx";

export function Marcador({ juego, etapa, nombre, color }: { juego: Juego; etapa: Etapa; nombre: string; color: string | null }) {
  const [subio, setSubio] = useState(false);
  const peque = etapa === "peques";
  const mayor = etapa === "bachillerato" || etapa === "media";

  // Si volvió con un nivel nuevo, se celebra una sola vez en este aparato
  useEffect(() => {
    try {
      const clave = `nivel:${nombre}`;
      const antes = Number(localStorage.getItem(clave));
      localStorage.setItem(clave, String(juego.nivel));
      if (antes && juego.nivel > antes) {
        setSubio(true);
        sonar("nivel");
      }
    } catch {}
  }, [juego.nivel, nombre]);

  const meta = Math.min(juego.hoy, juego.meta);
  return (
    <section className="banda saludo">
      {subio && <Confeti />}
      <div className="saludo-fila">
        <h1>{mayor ? `Hola, ${nombre}` : `¡Hola, ${nombre}!`}</h1>
        <div className="saludo-botones">
          <details className="mi-color">
            <summary className="juego-salir" aria-label="Cambiar mi color">🎨</summary>
            <form action={elegirColor}>
              <p>Mi color</p>
              {Object.entries(COLORES).map(([id, texto]) => (
                <button key={id} name="color" value={id} className={`muestra ${id}`} aria-pressed={color === id} aria-label={texto} title={texto} onClick={() => sonar("pieza")} />
              ))}
              <button name="color" value="" className="muestra-original">El de siempre</button>
            </form>
          </details>
          <BotonSonido />
        </div>
      </div>
      {subio && <p className="subio" role="status">🎉 {mayor ? "Subiste" : "¡Subiste"} al nivel {juego.nivel}{mayor ? "" : "!"}</p>}
      <div className="marcadores">
        <div><strong>★ {juego.estrellas}</strong><span>{mayor ? "aciertos" : juego.estrellas === 1 ? "estrella" : "estrellas"}</span></div>
        {!peque && <div><strong>🔥 {juego.racha}</strong><span>{juego.racha === 1 ? "día seguido" : "días seguidos"}</span></div>}
        <div><strong>⚡ {juego.nivel}</strong><span>nivel</span></div>
      </div>
      <div className="medidor">
        <span>{juego.enNivel} de {juego.delNivel} puntos para el nivel {juego.nivel + 1}</span>
        <progress value={juego.enNivel} max={juego.delNivel} />
      </div>
      <div className="medidor">
        <span>
          {meta >= juego.meta
            ? mayor ? "Meta de hoy cumplida" : "¡Meta de hoy cumplida! Puedes descansar 😊"
            : `Meta de hoy: ${meta} de ${juego.meta} retos`}
        </span>
        <progress className="meta" value={meta} max={juego.meta} />
      </div>
    </section>
  );
}

const CARAS: Record<Tema["estado"], { icono: string; texto: string }> = {
  nuevo: { icono: "▶", texto: "Nuevo" },
  "en curso": { icono: "⏳", texto: "A medias" },
  practicado: { icono: "↻", texto: "Practícalo otra vez" },
  logrado: { icono: "✓", texto: "Logrado" },
  dominado: { icono: "🏆", texto: "Dominado" },
};
// El camino serpentea, como un mapa
const CURVA = [0, 1, 1.5, 1, 0, -1, -1.5, -1];

export function Mapa({ temas, etapa }: { temas: Tema[]; etapa: Etapa }) {
  const mayor = etapa === "bachillerato" || etapa === "media";
  const siguiente = temas.find((t) => t.porReforzar && t.estado !== "dominado" && t.estado !== "logrado")
    ?? temas.find((t) => t.estado === "en curso" || t.estado === "nuevo" || t.estado === "practicado");
  const grados = [...new Set(temas.map((t) => t.grado))];
  return (
    <section className="tarjeta aventura">
      <h2>{mayor ? "Tus temas" : "Tu mapa de aventuras"}</h2>
      <p className="nota">{mayor ? "Toca un tema para practicarlo." : "Toca un círculo para jugar."}</p>
      {grados.map((g) => (
        <div key={g} className="mapa">
          <p className="mapa-grado">Grado {g}°</p>
          <ol>
            {temas.filter((t) => t.grado === g).map((t, i) => (
              <li key={t.skill} style={{ "--curva": CURVA[i % CURVA.length] } as CSSProperties}>
                <form action={elegirTema.bind(null, t.skill)}>
                  <button type="submit" className={`nodo ${t.estado.replace(" ", "-")} ${t === siguiente ? "toca" : ""}`} onClick={() => sonar("pieza")}>
                    <span className="nodo-circulo" aria-hidden="true">{CARAS[t.estado].icono}</span>
                    <span className="nodo-nombre">{t.nombre}</span>
                    <span className="nodo-estado">{t === siguiente ? (mayor ? "Sigue este" : "¡Aquí vas!") : CARAS[t.estado].texto}</span>
                  </button>
                </form>
                {/* Solo donde ya se ve que cuesta */}
                {PREREQUISITOS[t.skill].length > 0 && (t.porReforzar || t.estado === "en curso" || t.estado === "practicado") && (
                  <Link className="no-entiendo" href={`/ruta/${t.skill}`}>¿No lo entiendes?</Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}

export function Logros({ logros, etapa }: { logros: Juego["logros"]; etapa: Etapa }) {
  const mayor = etapa === "bachillerato" || etapa === "media";
  // A los pequeños no se les habla de rachas
  const lista = etapa === "peques" ? logros.filter((l) => !l.id.startsWith("racha")) : logros;
  const van = lista.filter((l) => l.logrado).length;
  return (
    <section className="tarjeta">
      <h2>{mayor ? "Logros" : "Mis medallas"} <span className="nota">{van} de {lista.length}</span></h2>
      <ul className="medallas">
        {lista.map((l) => (
          <li key={l.id} className={l.logrado ? "ganada" : ""}>
            <button type="button" onClick={() => sonar(l.logrado ? "aplauso" : "toque")}>
              <span aria-hidden="true">{l.icono}</span>
              <strong>{l.nombre}</strong>
              <small>{l.logrado ? "¡Conseguida!" : l.como}</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
