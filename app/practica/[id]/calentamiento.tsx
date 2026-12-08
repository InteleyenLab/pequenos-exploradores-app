"use client";

// Las dos estaciones antes de los retos: descubrir con un ejemplo y unir parejas. No se califican.
import { useState, type CSSProperties } from "react";
import type { Calentamiento } from "../../../lib/practica.ts";
import { ApoyoSvg } from "../../componentes/apoyos-svg.tsx";
import { Expresion } from "../../componentes/mate.tsx";
import { sonar } from "../../componentes/sonidos.tsx";

export function Descubre({ ejemplo, vistos, mostrarOtro }: { ejemplo: Calentamiento["ejemplo"]; vistos: number; mostrarOtro: () => void }) {
  const falta = vistos < ejemplo.pasos.length;
  return (
    <section className="tarjeta centro descubre">
      <p className="estacion">Descubre</p>
      <p>{ejemplo.explicacion}</p>
      <p className="ejercicio largo"><Expresion texto={ejemplo.texto} /></p>
      <ApoyoSvg apoyo={ejemplo.apoyo} />
      <ol className="pasos">
        {ejemplo.pasos.slice(0, vistos).map((p, i) => (
          <li key={i} className="frase-entra"><Expresion texto={p} /></li>
        ))}
      </ol>
      {falta && (
        <button type="button" className="btn claro destapar" onClick={mostrarOtro}>
          👆 {vistos === 0 ? "Muéstrame el primer paso" : "¿Y después?"}
        </button>
      )}
    </section>
  );
}

export function Parejas({ parejas, alCompletar }: { parejas: Calentamiento["parejas"]; alCompletar: () => void }) {
  // Los resultados se muestran en otro orden, siempre el mismo para el mismo juego
  const resultados = parejas.map((p) => p.resultado).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  const [elegido, setElegido] = useState<number | null>(null);
  const [unidas, setUnidas] = useState<number[]>([]);
  const [fallo, setFallo] = useState<string | null>(null);

  function probar(resultado: string) {
    if (elegido === null) return;
    if (parejas[elegido].resultado !== resultado) {
      sonar("error");
      setFallo(resultado);
      setTimeout(() => setFallo(null), 500);
      return;
    }
    const nuevas = [...unidas, elegido];
    setUnidas(nuevas);
    setElegido(null);
    if (nuevas.length === parejas.length) {
      sonar("combo");
      alCompletar();
    } else sonar("pareja");
  }

  return (
    <section className="tarjeta centro">
      <p className="estacion">Parejas</p>
      <p>{unidas.length === parejas.length ? "¡Todas unidas!" : "Toca una cuenta y después su resultado."}</p>
      <div className={`parejas ${parejas.some((p) => p.reto.length > 12) ? "largas" : ""}`} style={{ "--filas": parejas.length } as CSSProperties}>
        <div>
          {parejas.map((p, i) => (
            <button
              key={p.reto}
              type="button"
              className={`opcion ${unidas.includes(i) ? "unida" : ""}`}
              aria-pressed={elegido === i}
              disabled={unidas.includes(i)}
              onClick={() => {
                sonar("pieza");
                setElegido(i);
              }}
            >
              <Expresion texto={p.reto} />
            </button>
          ))}
        </div>
        <div>
          {resultados.map((r) => {
            const lista = unidas.some((i) => parejas[i].resultado === r);
            return (
              <button
                key={r}
                type="button"
                className={`opcion ${lista ? "unida" : ""} ${fallo === r ? "fallo" : ""}`}
                disabled={lista || elegido === null}
                onClick={() => probar(r)}
              >
                <Expresion texto={r} />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
