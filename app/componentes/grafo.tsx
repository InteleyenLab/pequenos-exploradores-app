"use client";

// El grafo de conocimiento como una red viva: los temas se atraen por sus conexiones y se repelen entre sí.
// Se arrastran, se acerca y se aleja, y al señalar uno se encienden sus vecinos.
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { baseDe, dominioDe, HILOS, hiloDe, PREREQUISITOS, type Hilo, type Mapa } from "../../lib/grafo.ts";
import { GRADO_DE, SKILLS, type SkillId } from "../../lib/motor.ts";
import "./grafo.css";

const TEMAS = Object.keys(PREREQUISITOS) as SkillId[];
const I = new Map(TEMAS.map((s, i) => [s, i]));
const ENLACES = TEMAS.flatMap((s) => PREREQUISITOS[s].map((r) => [I.get(r)!, I.get(s)!] as const));
const ABRE = new Map(TEMAS.map((s) => [s, TEMAS.filter((t) => PREREQUISITOS[t].includes(s))]));
const RADIO = TEMAS.map((s) => 6 + Math.min(8, (PREREQUISITOS[s].length + ABRE.get(s)!.length) * 1.4));
// Cada pensamiento tiende hacia su lado
const ANCLA: Record<Hilo, [number, number]> = {
  numerico: [0, 0], variacional: [210, 60], espacial: [-60, 210], metrico: [-220, 40], aleatorio: [10, -200],
};

type Punto = { x: number; y: number; vx: number; vy: number };

function paso(p: Punto[], calor: number, fijo: number) {
  for (let i = 0; i < p.length; i++) {
    for (let j = i + 1; j < p.length; j++) {
      const dx = p[j].x - p[i].x, dy = p[j].y - p[i].y;
      const d2 = Math.max(80, dx * dx + dy * dy);
      const f = (2600 * calor) / d2;
      p[i].vx -= dx * f * 0.1; p[i].vy -= dy * f * 0.1;
      p[j].vx += dx * f * 0.1; p[j].vy += dy * f * 0.1;
    }
  }
  for (const [a, b] of ENLACES) {
    const dx = p[b].x - p[a].x, dy = p[b].y - p[a].y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const f = ((d - 80) / d) * 0.05 * calor;
    p[a].vx += dx * f; p[a].vy += dy * f;
    p[b].vx -= dx * f; p[b].vy -= dy * f;
  }
  for (let i = 0; i < p.length; i++) {
    const [ax, ay] = ANCLA[hiloDe(TEMAS[i])];
    p[i].vx += (ax - p[i].x) * 0.012 * calor;
    p[i].vy += (ay - p[i].y) * 0.012 * calor;
    p[i].vx *= 0.78; p[i].vy *= 0.78;
    if (i === fijo) continue;
    p[i].x += p[i].vx; p[i].y += p[i].vy;
  }
}

// Posiciones de partida, sin azar para que el servidor y el navegador dibujen lo mismo
function acomodar(): Punto[] {
  const p = TEMAS.map((s, i) => ({ x: ANCLA[hiloDe(s)][0] + ((i * 53) % 97) - 48, y: ANCLA[hiloDe(s)][1] + ((i * 31) % 89) - 44, vx: 0, vy: 0 }));
  for (let n = 0; n < 320; n++) paso(p, 1 - n / 360, -1);
  return p;
}
const INICIAL = acomodar();
const xs = INICIAL.map((p) => p.x), ys = INICIAL.map((p) => p.y);
const CAJA = {
  x: Math.floor(Math.min(...xs)) - 40,
  y: Math.floor(Math.min(...ys)) - 40,
  w: Math.ceil(Math.max(...xs) - Math.min(...xs)) + 80,
  h: Math.ceil(Math.max(...ys) - Math.min(...ys)) + 80,
};
const CENTRO = { x: CAJA.x + CAJA.w / 2, y: CAJA.y + CAJA.h / 2 };
const r1 = (n: number) => Math.round(n * 10) / 10;

export function Grafo({ mapa }: { mapa?: Mapa }) {
  const [elegido, setElegido] = useState<SkillId | null>(null);
  const [sobre, setSobre] = useState<SkillId | null>(null);
  const [grande, setGrande] = useState(false);
  const [vista, setVista] = useState({ x: 0, y: 0, k: 1 });
  const [ancho, setAncho] = useState(360);
  const [, setCuadro] = useState(0);

  const puntos = useRef<Punto[]>(INICIAL.map((p) => ({ ...p })));
  const calor = useRef(0);
  const cuadro = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const agarrado = useRef(-1);
  const movido = useRef(0);

  // Anima mientras haya "calor"; después se queda quieto y no gasta batería
  function despertar(cuanto: number) {
    calor.current = Math.max(calor.current, cuanto);
    if (cuadro.current) return;
    const latir = () => {
      paso(puntos.current, calor.current, agarrado.current);
      calor.current *= 0.97;
      setCuadro((n) => n + 1);
      cuadro.current = calor.current > 0.03 ? requestAnimationFrame(latir) : 0;
    };
    cuadro.current = requestAnimationFrame(latir);
  }

  useEffect(() => {
    // Un empujón al entrar para que se vea viva
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const [i, p] of puntos.current.entries()) { p.x *= 0.6; p.y *= 0.6; p.vx = ((i % 5) - 2) * 2; }
      despertar(0.9);
    }
    const medir = new ResizeObserver(([e]) => setAncho(e.contentRect.width || 360));
    if (svg.current) medir.observe(svg.current);
    return () => {
      medir.disconnect();
      cancelAnimationFrame(cuadro.current);
      cuadro.current = 0;
    };
  }, []);

  const acercar = (factor: number, en = CENTRO) =>
    setVista((v) => {
      const k = Math.min(4, Math.max(0.5, v.k * factor));
      return { k, x: en.x - ((en.x - v.x) / v.k) * k, y: en.y - ((en.y - v.y) / v.k) * k };
    });

  // La rueda solo acerca en pantalla grande o con Ctrl, para no secuestrar el desplazamiento de la página
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const rueda = (e: WheelEvent) => {
      if (!grande && !e.ctrlKey) return;
      e.preventDefault();
      acercar(e.deltaY < 0 ? 1.15 : 1 / 1.15, enLienzo(e.clientX, e.clientY));
    };
    el.addEventListener("wheel", rueda, { passive: false });
    return () => el.removeEventListener("wheel", rueda);
  }, [grande]);

  // Del dedo o ratón a las coordenadas del dibujo (antes de acercar)
  function enLienzo(cx: number, cy: number) {
    const m = svg.current!.getScreenCTM()!.inverse();
    return { x: m.a * cx + m.c * cy + m.e, y: m.b * cx + m.d * cy + m.f };
  }

  function bajar(e: PointerEvent, nodo = -1) {
    svg.current!.setPointerCapture(e.pointerId);
    dedos.current.set(e.pointerId, enLienzo(e.clientX, e.clientY));
    if (dedos.current.size === 1) { agarrado.current = nodo; movido.current = 0; }
  }

  function mover(e: PointerEvent) {
    const antes = dedos.current.get(e.pointerId);
    if (!antes) return;
    const ahora = enLienzo(e.clientX, e.clientY);
    const otro = [...dedos.current].find(([id]) => id !== e.pointerId)?.[1];
    dedos.current.set(e.pointerId, ahora);
    if (otro) {
      // Dos dedos: pellizcar
      const d0 = Math.hypot(antes.x - otro.x, antes.y - otro.y), d1 = Math.hypot(ahora.x - otro.x, ahora.y - otro.y);
      if (d0 > 5) acercar(d1 / d0, { x: (ahora.x + otro.x) / 2, y: (ahora.y + otro.y) / 2 });
      movido.current = 99;
      return;
    }
    const dx = ahora.x - antes.x, dy = ahora.y - antes.y;
    movido.current += Math.abs(dx) + Math.abs(dy);
    if (agarrado.current >= 0) {
      const p = puntos.current[agarrado.current];
      p.x += dx / vista.k; p.y += dy / vista.k;
      despertar(0.4);
      setCuadro((n) => n + 1);
    } else setVista((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  }

  function soltar(e: PointerEvent) {
    if (!dedos.current.delete(e.pointerId)) return;
    if (dedos.current.size) return;
    if (movido.current < 6 && e.type === "pointerup") {
      const s = agarrado.current >= 0 ? TEMAS[agarrado.current] : null;
      setElegido((v) => (v === s ? null : s));
    }
    agarrado.current = -1;
  }

  const foco = sobre ?? elegido;
  const camino = elegido && !sobre ? new Set<SkillId>([elegido, ...baseDe(elegido)]) : null;
  const encendidos = camino ?? (foco ? new Set<SkillId>([foco, ...PREREQUISITOS[foco], ...ABRE.get(foco)!]) : null);
  // Píxeles de pantalla por unidad del dibujo: las letras se ven siempre del mismo tamaño
  const escala = (ancho / CAJA.w) * vista.k;
  const letra = 11 / Math.max(0.2, escala);
  const todosLosNombres = escala >= 0.85;

  return (
    <div className={`grafo ${grande ? "grande" : ""}`} onKeyDown={(e) => e.key === "Escape" && setGrande(false)}>
      <p className="grafo-aviso" aria-live="polite">
        {elegido ? (
          <>
            <strong>{SKILLS[elegido].nombre}</strong> ({GRADO_DE[elegido]}°).{" "}
            {PREREQUISITOS[elegido].length ? <>Antes: {PREREQUISITOS[elegido].map((r) => SKILLS[r].nombre).join(" · ")}.</> : "Es un punto de partida."}{" "}
            {ABRE.get(elegido)!.length > 0 && <>Abre el camino a: {ABRE.get(elegido)!.map((r) => SKILLS[r].nombre).join(" · ")}.</>}
          </>
        ) : (
          "Toca un tema para ver sus conexiones. Arrastra para moverlos y usa + y − para acercar."
        )}
      </p>
      <div className="grafo-marco">
        <svg
          ref={svg}
          viewBox={`${CAJA.x} ${CAJA.y} ${CAJA.w} ${CAJA.h}`}
          role="group"
          aria-label="Red de temas de matemáticas"
          onPointerDown={(e) => bajar(e)}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={soltar}
        >
          <g transform={`translate(${r1(vista.x)} ${r1(vista.y)}) scale(${vista.k})`}>
            {ENLACES.map(([a, b]) => {
              const luz = encendidos?.has(TEMAS[a]) && encendidos.has(TEMAS[b]);
              const p = puntos.current[a], q = puntos.current[b];
              return <line key={`${a}-${b}`} className={luz ? "luz" : encendidos ? "tenue" : ""} x1={r1(p.x)} y1={r1(p.y)} x2={r1(q.x)} y2={r1(q.y)} />;
            })}
            {TEMAS.map((s, i) => {
              const p = puntos.current[i];
              const apagado = encendidos && !encendidos.has(s);
              const dominio = mapa ? dominioDe(mapa, s) : "";
              return (
                <g
                  key={s}
                  className={`nodo ${mapa ? dominio : hiloDe(s)} ${apagado ? "tenue" : ""} ${elegido === s ? "elegido" : ""}`}
                  transform={`translate(${r1(p.x)} ${r1(p.y)})`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={elegido === s}
                  aria-label={`${SKILLS[s].nombre}, grado ${GRADO_DE[s]}${mapa ? { si: ", lo sabe", no: ", por reforzar", nose: ", sin comprobar" }[dominioDe(mapa, s)] : ""}`}
                  onPointerDown={(e) => { e.stopPropagation(); bajar(e, i); }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setSobre(s)}
                  onPointerLeave={() => setSobre(null)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    setElegido(elegido === s ? null : s);
                  }}
                >
                  <circle className="halo" r={RADIO[i] + 9} />
                  <circle className="punto" r={RADIO[i]} />
                  {!apagado && (todosLosNombres || encendidos || RADIO[i] >= 12) && (
                    <text y={RADIO[i] + letra} fontSize={r1(letra)}>{SKILLS[s].nombre}</text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
        <div className="grafo-botones">
          <button type="button" onClick={() => acercar(1.3)} aria-label="Acercar">+</button>
          <button type="button" onClick={() => acercar(1 / 1.3)} aria-label="Alejar">−</button>
          <button type="button" onClick={() => { setVista({ x: 0, y: 0, k: 1 }); setElegido(null); despertar(0.6); }} aria-label="Volver a empezar">↺</button>
          <button type="button" onClick={() => setGrande(!grande)} aria-label={grande ? "Salir de pantalla completa" : "Pantalla completa"}>{grande ? "✕" : "⛶"}</button>
        </div>
      </div>
      <ul className="grafo-leyenda">
        {mapa
          ? [["si", "Lo sabe"], ["no", "Por reforzar"], ["nose", "Sin comprobar"]].map(([c, t]) => <li key={c} className={c}>{t}</li>)
          : (Object.keys(HILOS) as Hilo[]).map((h) => <li key={h} className={h}>{HILOS[h]}</li>)}
      </ul>
    </div>
  );
}
