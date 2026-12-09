"use client";

// Animaciones entre retos y al terminar una práctica. Todo con CSS sobre transform y opacity.
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { xpDePractica } from "../../lib/juego.ts";
import { elegirTema, siguienteDelCurso, siguientePractica } from "../acciones.ts";
import { ExploradorSvg } from "./explorador.tsx";
import { sonar } from "./sonidos.tsx";

const COLORES = ["#e8722c", "#e7396d", "#44b9b7", "#b3cc30", "#26348b", "#ffd93b"];

export function Confeti({ piezas = 36 }: { piezas?: number }) {
  return (
    <div className="confeti" aria-hidden="true">
      {Array.from({ length: piezas }, (_, i) => (
        <i
          key={i}
          style={{
            "--x": `${(i * 37) % 100}%`,
            "--c": COLORES[i % COLORES.length],
            "--d": `${(i % 9) * 0.07}s`,
            "--g": `${((i * 53) % 140) - 70}px`,
            "--t": `${1.4 + (i % 5) * 0.2}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

export type Salto = { titulo: string; detalle: string; antes: number; despues: number };

const ANIMOS = ["¡Vas muy bien!", "¡Qué buena cabeza!", "¡Sigue así!", "¡Eso es explorar!"];
const ANIMOS_MAYOR = ["Correcto", "Bien resuelto", "Vas en racha", "Eso es"];
export const animo = (n: number, mayor = false) => (mayor ? ANIMOS_MAYOR : ANIMOS)[n % ANIMOS.length];

// Pantalla corta entre un reto y el siguiente. Se cierra sola o con un toque.
export function Transicion({ salto, alTerminar }: { salto: Salto; alTerminar: () => void }) {
  const fin = useRef(alTerminar);
  useEffect(() => {
    fin.current = alTerminar;
  });
  useEffect(() => {
    sonar("salto");
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => fin.current(), quieto ? 0 : 1600);
    return () => clearTimeout(t);
  }, []);

  return (
    <button type="button" className="transicion" onClick={alTerminar} autoFocus>
      <span className="transicion-heroe"><ExploradorSvg expresion="feliz" tamano={150} /></span>
      <span className="transicion-titulo">{salto.titulo}</span>
      <span className="transicion-detalle">{salto.detalle}</span>
      <span className="transicion-barra">
        <span style={{ "--antes": `${salto.antes}%`, "--despues": `${salto.despues}%` } as CSSProperties} />
      </span>
      <span className="transicion-toca">Toca para seguir</span>
    </button>
  );
}

// Cuenta de cero hasta el valor, como un marcador
function Contador({ hasta }: { hasta: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || hasta <= 0) {
      setN(hasta);
      return;
    }
    let actual = 0;
    const paso = setInterval(() => {
      actual += 1;
      setN(actual);
      if (actual >= hasta) clearInterval(paso);
    }, Math.max(60, 700 / hasta));
    return () => clearInterval(paso);
  }, [hasta]);
  return <>{n}</>;
}

export function Logro({ aciertos, total, racha, mayor, children }: { aciertos: number; total: number; racha: number; mayor?: boolean; children?: ReactNode }) {
  useEffect(() => sonar("logro"), []);
  return (
    <div className="centro logro">
      <Confeti piezas={60} />
      <div className="logro-heroe"><ExploradorSvg expresion="feliz" tamano={130} /></div>
      <h1>{mayor ? "Práctica completada" : "¡Práctica terminada!"}</h1>
      <div className="logro-cifras">
        <div><strong>★ <Contador hasta={aciertos} /></strong><span>{mayor ? (aciertos === 1 ? "punto" : "puntos") : aciertos === 1 ? "estrella" : "estrellas"}</span></div>
        <div><strong>+<Contador hasta={xpDePractica(aciertos, total)} /></strong><span>puntos de experiencia</span></div>
        <div><strong>☀ <Contador hasta={racha} /></strong><span>{racha === 1 ? "día seguido" : "días seguidos"}</span></div>
      </div>
      {children}
    </div>
  );
}

// Botones del final: seguir con otra práctica pendiente o volver al inicio
// ruta: cuando conviene volver a la base antes de seguir
export function BotonesFinal({ tareaId, ruta }: { tareaId: string; ruta?: { href: string; texto: string } }) {
  const [siguiente, setSiguiente] = useState<{ id: string; nombre: string } | null>(null);
  const [delCurso, setDelCurso] = useState<{ skill: string; nombre: string } | null>(null);
  useEffect(() => {
    siguientePractica(tareaId).then(setSiguiente).catch(() => {});
    siguienteDelCurso(tareaId).then(setDelCurso).catch(() => {});
  }, [tareaId]);

  // Si no toca volver a la base ni hay otra práctica pendiente, se ofrece el siguiente tema del curso
  const tema = delCurso && (
    <form action={elegirTema.bind(null, delCurso.skill)}>
      <button type="submit" className="btn naranja juego-cta" title={delCurso.nombre}>Siguiente tema del curso</button>
    </form>
  );
  if (ruta) {
    return (
      <>
        <Link className="btn claro" href="/inicio">Inicio</Link>
        <Link className="btn naranja juego-cta" href={ruta.href}>{ruta.texto}</Link>
      </>
    );
  }
  if (!siguiente) {
    return tema ? (
      <>
        <Link className="btn claro" href="/inicio">Inicio</Link>
        {tema}
      </>
    ) : <Link className="btn naranja juego-cta" href="/inicio">Volver al inicio</Link>;
  }
  return (
    <>
      <Link className="btn claro" href="/inicio">Inicio</Link>
      <Link className="btn naranja juego-cta" href={`/practica/${siguiente.id}`} title={siguiente.nombre}>Siguiente práctica</Link>
    </>
  );
}
