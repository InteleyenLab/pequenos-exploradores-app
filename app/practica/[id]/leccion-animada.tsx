"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ColorLeccion, LeccionPrimaria, Manipulable } from "../../../lib/lecciones-primaria.ts";
import type { Etapa } from "../../../lib/reglas.ts";
import { ExploradorSvg } from "../../componentes/explorador.tsx";
import { Transicion, type Salto } from "../../componentes/fiesta.tsx";
import { BotonSonido, sonar, Sonoro } from "../../componentes/sonidos.tsx";

type Estacion = "mira" | "toca" | "descubre";

function IconoBocina() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.8 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

function verticesPoligono(lados: number, cx: number, cy: number, rx: number, ry: number): [number, number][] {
  if (lados === 4) {
    return [
      [cx - rx, cy - ry],
      [cx + rx, cy - ry],
      [cx + rx, cy + ry],
      [cx - rx, cy + ry],
    ];
  }
  const inicio = -Math.PI / 2;
  return Array.from({ length: lados }, (_, i) => {
    const a = inicio + (i * 2 * Math.PI) / lados;
    return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
  });
}

function sectorSvg(cx: number, cy: number, r: number, a1: number, a2: number) {
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy + r * Math.sin(a2);
  const largo = a2 - a1 > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largo} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

const PUNTOS_DADO: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

function colorHex(c: ColorLeccion): string {
  if (c === "pink") return "var(--pink)";
  if (c === "orange") return "var(--orange)";
  if (c === "lime") return "var(--lime)";
  return "var(--teal)";
}

function EscenarioManipulable({
  m,
  listo,
  alCompletar,
}: {
  m: Manipulable;
  listo: boolean;
  alCompletar: () => void;
}) {
  const [paso, setPaso] = useState(0);
  const [tocados, setTocados] = useState<number[]>([]);
  const [valorBarra, setValorBarra] = useState(m.tipo === "barra_medida" ? (m.modo === "comparar" ? 0 : m.modo === "decimos" ? 20 : m.modo === "millones" ? 0 : m.modo === "operar_decimal" ? 0 : m.valorA) : 0);
  const [tiempoVal, setTiempoVal] = useState(m.tipo === "tiempo_dinero" ? (m.modo === "billetes" ? 0 : m.modo === "reloj" ? 0 : m.valorInicial) : 0);
  const [grafVal, setGrafVal] = useState(m.tipo === "barras_graf" ? (m.modo === "tabla" ? 0 : m.series[0]?.inicial ?? 0) : 0);
  const [partido, setPartido] = useState(false);
  const [capas, setCapas] = useState(1);
  const [avisoToca, setAvisoToca] = useState("");

  useEffect(() => {
    setPaso(0);
    setTocados([]);
    setAvisoToca("");
    setPartido(false);
    setCapas(1);
    if (m.tipo === "barra_medida") {
      setValorBarra(m.modo === "comparar" || m.modo === "millones" || m.modo === "operar_decimal" ? 0 : m.modo === "decimos" ? m.valorA * 10 : m.valorA);
    }
    if (m.tipo === "tiempo_dinero") {
      setTiempoVal(m.modo === "billetes" || m.modo === "reloj" ? 0 : m.valorInicial);
    }
    if (m.tipo === "barras_graf") {
      setGrafVal(m.modo === "tabla" ? 0 : m.series[0]?.inicial ?? 0);
    }
  }, [m]);

  function celebrar() {
    if (!listo) {
      sonar("combo");
      alCompletar();
    } else sonar("pieza");
  }

  // ---- 1. Fichas ----
  if (m.tipo === "fichas") {
    if (m.modo === "secuencia") {
      const actual = (m.inicial ?? 10) + paso;
      const metaFaltante = m.meta - (m.inicial ?? 10);
      return (
        <div className="la-box">
          <p className="la-numero">{actual}</p>
          <div className="la-fichas-grid" aria-label={`${actual} fichas`}>
            {Array.from({ length: actual }, (_, i) => (
              <span key={i} className={`la-ficha ${i >= (m.inicial ?? 10) ? "nueva" : ""}`}>{i + 1}</span>
            ))}
          </div>
          <div className="la-controles">
            <button
              type="button"
              className="btn claro"
              disabled={paso <= 0}
              onClick={() => {
                sonar("pieza");
                setPaso((p) => Math.max(0, p - 1));
              }}
            >
              - 1
            </button>
            <button
              type="button"
              className="btn naranja"
              disabled={paso >= metaFaltante}
              onClick={() => {
                const sig = paso + 1;
                setPaso(sig);
                if (sig >= metaFaltante) celebrar();
                else sonar("pieza");
              }}
            >
              + 1 ficha
            </button>
          </div>
        </div>
      );
    }

    if (m.modo === "fila") {
      const total = m.grupos ?? 6;
      const posIzq = m.porGrupo ?? 2;
      const sigDerecha = total - tocados.length - 1;
      return (
        <div className="la-box">
          <p className="la-subdato">Toca de derecha a izquierda hasta llegar a {m.etiquetaPosicion ?? "Luis"}</p>
          <div className="la-fila-ninos">
            {Array.from({ length: total }, (_, idx) => {
              const esLuis = idx + 1 === posIzq;
              const marcado = tocados.includes(idx);
              const ordenDer = total - idx;
              const esSiguiente = idx === sigDerecha && !listo;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`la-nino ${esLuis ? "luis" : ""} ${marcado ? "marcado" : ""} ${esSiguiente ? "pulsa" : ""}`}
                  disabled={marcado || !esSiguiente}
                  onClick={() => {
                    const nuevos = [...tocados, idx];
                    setTocados(nuevos);
                    if (esLuis) celebrar();
                    else sonar("pieza");
                  }}
                >
                  <span className="la-nino-num">{marcado ? ordenDer : "?"}</span>
                  <span className="la-nino-nom">{esLuis ? (m.etiquetaPosicion ?? "Luis") : `#${idx + 1}`}</span>
                </button>
              );
            })}
          </div>
          <p className="la-cuenta-vivo">Contados desde la derecha: <strong>{tocados.length}</strong></p>
        </div>
      );
    }

    if (m.modo === "montones" && m.items) {
      const totalCanasta = tocados.reduce((acc, i) => acc + (m.items?.[i]?.cantidad ?? 0), 0);
      return (
        <div className="la-box">
          <div className="la-montones">
            {m.items.map((it, idx) => {
              const guardado = tocados.includes(idx);
              return (
                <button
                  key={it.etiqueta}
                  type="button"
                  className={`la-monton ${guardado ? "hecho" : ""}`}
                  style={{ borderColor: colorHex(it.color) }}
                  disabled={guardado}
                  onClick={() => {
                    const nuevos = [...tocados, idx];
                    setTocados(nuevos);
                    if (nuevos.length >= m.meta) celebrar();
                    else sonar("pareja");
                  }}
                >
                  <strong>{it.etiqueta}</strong>
                  <span>{guardado ? "En canasta" : "Tocar para sumar"}</span>
                </button>
              );
            })}
          </div>
          <div className="la-canasta">
            Total en la canasta: <strong>{totalCanasta}</strong> frutas
          </div>
        </div>
      );
    }

    if (m.modo === "grupos") {
      const bolsas = (m.inicial ?? 1) + paso;
      const por = m.porGrupo ?? 3;
      const sumaTxt = Array.from({ length: bolsas }, () => por).join(" + ");
      return (
        <div className="la-box">
          <div className="la-bolsas">
            {Array.from({ length: bolsas }, (_, b) => (
              <div key={b} className="la-bolsa frase-entra">
                {Array.from({ length: por }, (__, j) => <span key={j} className="la-ficha-mini" />)}
              </div>
            ))}
          </div>
          <p className="la-cuenta-vivo">{sumaTxt} = <strong>{bolsas * por}</strong> ({bolsas} × {por})</p>
          <button
            type="button"
            className="btn naranja"
            disabled={bolsas >= m.meta}
            onClick={() => {
              const sig = paso + 1;
              setPaso(sig);
              if ((m.inicial ?? 1) + sig >= m.meta) celebrar();
              else sonar("pieza");
            }}
          >
            {m.etiqueta}
          </button>
        </div>
      );
    }

    if (m.modo === "reparto") {
      const vasos = m.grupos ?? 4;
      const total = m.porGrupo ?? 12;
      const repartidos = paso * vasos;
      const quedan = Math.max(0, total - repartidos);
      return (
        <div className="la-box">
          <p className="la-subdato">Por repartir: <strong>{quedan}</strong></p>
          <div className="la-vasos">
            {Array.from({ length: vasos }, (_, v) => (
              <div key={v} className="la-vaso">
                <div className="la-vaso-fichas">
                  {Array.from({ length: paso }, (__, f) => <span key={f} className="la-ficha-mini frase-entra" />)}
                </div>
                <small>#{v + 1}: {paso}</small>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn naranja"
            disabled={paso >= m.meta}
            onClick={() => {
              const sig = paso + 1;
              setPaso(sig);
              if (sig >= m.meta) celebrar();
              else sonar("pieza");
            }}
          >
            {m.etiqueta}
          </button>
        </div>
      );
    }

    if (m.modo === "dos_pasos") {
      const cambios = m.datos ?? [6, -4];
      const ini = m.inicial ?? 12;
      const actual = ini + (paso >= 1 ? cambios[0] : 0) + (paso >= 2 ? cambios[1] : 0);
      return (
        <div className="la-box">
          <p className="la-numero">{actual}</p>
          <div className="la-pasos-linea">
            <span className={paso >= 0 ? "activo" : ""}>Inicio: {ini}</span>
            <span className={paso >= 1 ? "activo" : ""}>Paso 1: +{cambios[0]} = {ini + cambios[0]}</span>
            <span className={paso >= 2 ? "activo" : ""}>Paso 2: {cambios[1]} = {ini + cambios[0] + cambios[1]}</span>
          </div>
          <button
            type="button"
            className="btn naranja"
            disabled={paso >= 2}
            onClick={() => {
              const sig = paso + 1;
              setPaso(sig);
              if (sig >= 2) celebrar();
              else sonar("pieza");
            }}
          >
            {paso === 0 ? `Paso 1: sumar +${cambios[0]}` : paso === 1 ? `Paso 2: quitar ${Math.abs(cambios[1])}` : "Dos pasos listos"}
          </button>
        </div>
      );
    }

    if (m.modo === "bolsa") {
      const azules = m.grupos ?? 4;
      return (
        <div className="la-box">
          <div className="la-bolsa-bolas">
            {Array.from({ length: paso }, (_, i) => (
              <span key={i} className={`la-bola frase-entra ${i < azules ? "azul" : "roja"}`}>
                {i < azules ? "Azul" : "Roja"}
              </span>
            ))}
            {paso === 0 && <span className="la-subdato">Bolsa cerrada: 4 azules y 2 rojas</span>}
          </div>
          <p className="la-cuenta-vivo">Bolas sacadas: <strong>{paso}</strong></p>
          <button
            type="button"
            className="btn naranja"
            disabled={paso >= m.meta}
            onClick={() => {
              const sig = paso + 1;
              setPaso(sig);
              if (sig >= m.meta) celebrar();
              else sonar("pieza");
            }}
          >
            {m.etiqueta}
          </button>
        </div>
      );
    }

    if (m.modo === "saltos") {
      const salto = m.porGrupo ?? 4;
      const tope = m.grupos ?? 22;
      const actual = paso * salto;
      return (
        <div className="la-box">
          <div className="la-pista">
            <div className="la-pista-progreso" style={{ width: `${Math.min(100, (actual / tope) * 100)}%` }} />
            {Array.from({ length: paso }, (_, i) => (
              <span key={i} className="la-bandera frase-entra" style={{ left: `${((i + 1) * salto * 100) / tope}%` }}>
                {(i + 1) * salto}m
              </span>
            ))}
          </div>
          <p className="la-cuenta-vivo">Banderas colocadas hasta {tope} m: <strong>{paso}</strong></p>
          <button
            type="button"
            className="btn naranja"
            disabled={paso >= m.meta}
            onClick={() => {
              const sig = paso + 1;
              setPaso(sig);
              if (sig >= m.meta) celebrar();
              else sonar("pieza");
            }}
          >
            {m.etiqueta}
          </button>
        </div>
      );
    }

    // frecuencias (moda)
    const datos = m.datos ?? [6, 9, 4, 6, 4, 6, 8];
    const unicos = [...new Set(datos)].sort((a, b) => a - b);
    const cuentaDe = (val: number) => tocados.filter((idx) => datos[idx] === val).length;
    return (
      <div className="la-box">
        <div className="la-tarjetas-datos">
          {datos.map((val, idx) => {
            const usado = tocados.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                className={`la-dato-btn ${usado ? "usado" : ""}`}
                disabled={usado}
                onClick={() => {
                  const nuevos = [...tocados, idx];
                  setTocados(nuevos);
                  if (nuevos.length >= datos.length) celebrar();
                  else sonar("pieza");
                }}
              >
                {val}
              </button>
            );
          })}
        </div>
        <div className="la-conteo-moda">
          {unicos.map((val) => {
            const c = cuentaDe(val);
            return (
              <div key={val} className={`la-moda-col ${c >= 3 ? "gana" : ""}`}>
                <span>Nota {val}</span>
                <strong>{c} {c === 1 ? "vez" : "veces"}</strong>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ---- 2. Polígono ----
  if (m.tipo === "poligono") {
    const rx = m.ancho ? 120 : 88;
    const ry = 82;
    const pts = verticesPoligono(m.lados, 160, 110, rx, ry);
    const sumaPerimetro = m.medidas ? tocados.reduce((s, i) => s + (m.medidas?.[i] ?? 0), 0) : 0;

    return (
      <div className="la-box">
        <svg className="la-svg" viewBox="0 0 320 220" role="img" aria-label={m.nombreFigura}>
          <polygon
            points={pts.map((p) => p.join(",")).join(" ")}
            fill="#e4f7f7"
            stroke="#0c2237"
            strokeWidth="3"
          />
          {pts.map(([x1, y1], i) => {
            const [x2, y2] = pts[(i + 1) % pts.length];
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            const activo = tocados.includes(i);
            if (m.contar === "lados" || m.contar === "perimetro") {
              return (
                <g
                  key={i}
                  className="la-svg-clic"
                  role="button"
                  tabIndex={0}
                  aria-label={m.medidas ? `Lado ${i + 1} de ${m.medidas[i]} cm` : `Lado ${i + 1}`}
                  onClick={() => {
                    if (activo) return;
                    const nuevos = [...tocados, i];
                    setTocados(nuevos);
                    if (nuevos.length >= m.lados) celebrar();
                    else sonar("pieza");
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    if (activo) return;
                    const nuevos = [...tocados, i];
                    setTocados(nuevos);
                    if (nuevos.length >= m.lados) celebrar();
                    else sonar("pieza");
                  }}
                >
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={activo ? "#e8722c" : "#26348b"} strokeWidth={activo ? 8 : 5} strokeLinecap="round" />
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={28} />
                  <circle cx={mx} cy={my} r={16} fill={activo ? "#e8722c" : "#ffffff"} stroke="#0c2237" strokeWidth="2.5" />
                  <text x={mx} y={my + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill={activo ? "#fff" : "#0c2237"}>
                    {m.medidas ? `${m.medidas[i]}` : activo ? tocados.indexOf(i) + 1 : "+"}
                  </text>
                </g>
              );
            }
            return (
              <g
                key={i}
                className="la-svg-clic"
                role="button"
                tabIndex={0}
                aria-label={`Esquina ${i + 1}`}
                onClick={() => {
                  if (activo) return;
                  const nuevos = [...tocados, i];
                  setTocados(nuevos);
                  if (nuevos.length >= m.lados) celebrar();
                  else sonar("pieza");
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  if (activo) return;
                  const nuevos = [...tocados, i];
                  setTocados(nuevos);
                  if (nuevos.length >= m.lados) celebrar();
                  else sonar("pieza");
                }}
              >
                {m.contar === "rectos" && activo && (
                  <rect x={x1 < 160 ? x1 : x1 - 16} y={y1 < 110 ? y1 : y1 - 16} width="16" height="16" fill="none" stroke="#e8722c" strokeWidth="3" />
                )}
                <circle cx={x1} cy={y1} r={22} fill="transparent" />
                <circle cx={x1} cy={y1} r={15} fill={activo ? "#e8722c" : "#ffffff"} stroke="#0c2237" strokeWidth="3" />
                <text x={x1} y={y1 + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill={activo ? "#fff" : "#0c2237"}>
                  {activo ? tocados.indexOf(i) + 1 : "?"}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="la-cuenta-vivo">
          {m.contar === "perimetro"
            ? <>Perímetro recorrido: <strong>{sumaPerimetro} cm</strong> ({tocados.length}/{m.lados} lados)</>
            : <>Marcados: <strong>{tocados.length}</strong> de {m.lados}</>}
        </p>
      </div>
    );
  }

  // ---- 3. Barra medida ----
  if (m.tipo === "barra_medida") {
    if (m.modo === "comparar") {
      return (
        <div className="la-box">
          <div className="la-barra-fila">
            <span>{m.tituloA}: {m.valorA} {m.unidad}</span>
            <div className="leccion-barra">
              {Array.from({ length: m.valorA }, (_, i) => (
                <div key={i} className={`leccion-pieza ${i < m.valorB ? "c" : i < m.valorB + valorBarra ? "a" : ""}`} />
              ))}
            </div>
          </div>
          <div className="la-barra-fila">
            <span>{m.tituloB}: {m.valorB} {m.unidad}</span>
            <div className="leccion-barra" style={{ width: `${(m.valorB / m.valorA) * 100}%` }}>
              {Array.from({ length: m.valorB }, (_, i) => <div key={i} className="leccion-pieza c" />)}
            </div>
          </div>
          <p className="la-cuenta-vivo">Cubos de más marcados: <strong>{valorBarra}</strong></p>
          <div className="la-controles">
            <button type="button" className="btn claro" disabled={valorBarra <= 0} onClick={() => { sonar("pieza"); setValorBarra((v) => Math.max(0, v - 1)); }}>- 1</button>
            <button type="button" className="btn naranja" disabled={valorBarra >= m.meta} onClick={() => {
              const sig = valorBarra + 1;
              setValorBarra(sig);
              if (sig >= m.meta) celebrar();
              else sonar("pieza");
            }}>+ 1 cubo que sobra</button>
          </div>
        </div>
      );
    }

    if (m.modo === "decimos") {
      return (
        <div className="la-box">
          <p className="la-cuenta-vivo">Total acumulado: <strong>{valorBarra} décimos</strong> (de 2,4 m)</p>
          <div className="la-barra-fila">
            <span>2 enteros = 20 décimos</span>
            <div className="leccion-barra">
              {Array.from({ length: 20 }, (_, i) => <div key={i} className="leccion-pieza c" />)}
            </div>
          </div>
          <div className="la-barra-fila">
            <span>Décimos sueltos agregados: {valorBarra - 20} de 4</span>
            <div className="leccion-barra">
              {Array.from({ length: 10 }, (_, i) => <div key={i} className={`leccion-pieza ${i < valorBarra - 20 ? "a" : ""}`} />)}
            </div>
          </div>
          <button
            type="button"
            className="btn naranja"
            disabled={valorBarra >= m.meta}
            onClick={() => {
              const sig = valorBarra + 1;
              setValorBarra(sig);
              if (sig >= m.meta) celebrar();
              else sonar("pieza");
            }}
          >
            Agregar 1 décimo (0,1)
          </button>
        </div>
      );
    }

    if (m.modo === "millones") {
      const txt = valorBarra === 0 ? "0" : valorBarra === 1 ? "3.000.000" : "3.400.000";
      return (
        <div className="la-box">
          <p className="la-numero">{txt}</p>
          <div className="la-controles">
            <button
              type="button"
              className="btn naranja"
              disabled={valorBarra >= 1}
              onClick={() => { sonar("pareja"); setValorBarra(1); }}
            >
              1. Poner 3 millones
            </button>
            <button
              type="button"
              className="btn naranja"
              disabled={valorBarra !== 1}
              onClick={() => { setValorBarra(2); celebrar(); }}
            >
              2. Sumar 400 mil
            </button>
          </div>
        </div>
      );
    }

    if (m.modo === "operar_decimal") {
      const decTotal = valorBarra * m.valorA;
      const conComa = (decTotal / 10).toFixed(1).replace(".", ",");
      return (
        <div className="la-box">
          <p className="la-numero">{conComa} m</p>
          <p className="la-cuenta-vivo">{valorBarra} pasos × 14 décimos = <strong>{decTotal} décimos</strong></p>
          <div className="leccion-barra">
            {Array.from({ length: m.meta }, (_, i) => (
              <div key={i} className={`leccion-pieza ${i < valorBarra ? "c" : ""}`} />
            ))}
          </div>
          <button
            type="button"
            className="btn naranja"
            disabled={valorBarra >= m.meta}
            onClick={() => {
              const sig = valorBarra + 1;
              setValorBarra(sig);
              if (sig >= m.meta) celebrar();
              else sonar("pieza");
            }}
          >
            Dar 1 paso (1,4 m)
          </button>
        </div>
      );
    }

    // escala (m->cm, kg->g, km->m)
    const equivalente = valorBarra * m.factor;
    return (
      <div className="la-box">
        <p className="la-numero">{valorBarra} {m.unidad} = {equivalente.toLocaleString("es-CO")} {m.unidad === "m" ? "cm" : m.unidad === "kg" ? "g" : "m"}</p>
        <div className="leccion-barra">
          {Array.from({ length: m.meta }, (_, i) => (
            <div key={i} className={`leccion-pieza ${i < valorBarra ? "c" : ""}`} />
          ))}
        </div>
        <div className="la-controles">
          <button type="button" className="btn claro" disabled={valorBarra <= 1} onClick={() => { sonar("pieza"); setValorBarra((v) => Math.max(1, v - 1)); }}>- 1 {m.unidad}</button>
          <button type="button" className="btn naranja" disabled={valorBarra >= m.meta} onClick={() => {
            const sig = valorBarra + 1;
            setValorBarra(sig);
            if (sig >= m.meta) celebrar();
            else sonar("pieza");
          }}>+ 1 {m.unidad}</button>
        </div>
      </div>
    );
  }

  // ---- 4. Tiempo y dinero ----
  if (m.tipo === "tiempo_dinero") {
    if (m.modo === "calendario") {
      const dias = tiempoVal * (m.extra ?? 7);
      return (
        <div className="la-box">
          <p className="la-numero">{tiempoVal} {tiempoVal === 1 ? "semana" : "semanas"} = {dias} días</p>
          <div className="la-calendario">
            {Array.from({ length: tiempoVal }, (_, sem) => (
              <div key={sem} className="la-cal-fila frase-entra">
                {["L", "M", "X", "J", "V", "S", "D"].map((d) => <span key={d}>{d}</span>)}
              </div>
            ))}
          </div>
          <button type="button" className="btn naranja" disabled={tiempoVal >= m.meta} onClick={() => {
            const sig = tiempoVal + 1;
            setTiempoVal(sig);
            if (sig >= m.meta) celebrar();
            else sonar("pieza");
          }}>{m.etiquetaPaso}</button>
        </div>
      );
    }

    if (m.modo === "reloj") {
      const horaActual = ((m.valorInicial + tiempoVal - 1) % 12) + 1;
      const angulo = (horaActual % 12) * 30;
      return (
        <div className="la-box">
          <svg className="la-svg" width="180" height="180" viewBox="0 0 200 200" role="img" aria-label={`Reloj marcando las ${horaActual}`}>
            <circle cx="100" cy="100" r="86" fill="#fff" stroke="#26348b" strokeWidth="6" />
            {Array.from({ length: 12 }, (_, i) => {
              const num = i + 1;
              const a = ((num * 30 - 90) * Math.PI) / 180;
              const x = 100 + 66 * Math.cos(a);
              const y = 100 + 66 * Math.sin(a);
              return (
                <text key={num} x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight={num === horaActual ? "900" : "700"} fill={num === horaActual ? "#e8722c" : "#0c2237"}>
                  {num}
                </text>
              );
            })}
            <g style={{ transform: `rotate(${angulo}deg)`, transformOrigin: "100px 100px", transition: "transform .35s cubic-bezier(.3, 1.3, .5, 1)" }}>
              <line x1="100" y1="100" x2="100" y2="52" stroke="#e8722c" strokeWidth="7" strokeLinecap="round" />
            </g>
            <circle cx="100" cy="100" r="7" fill="#0c2237" />
          </svg>
          <p className="la-cuenta-vivo">Son las <strong>{horaActual}</strong> en punto ({tiempoVal} de {m.meta} horas avanzadas)</p>
          <button type="button" className="btn naranja" disabled={tiempoVal >= m.meta} onClick={() => {
            const sig = tiempoVal + 1;
            setTiempoVal(sig);
            if (sig >= m.meta) celebrar();
            else sonar("pieza");
          }}>{m.etiquetaPaso}</button>
        </div>
      );
    }

    // billetes (m.valorInicial = 10000, m.extra = 6500)
    const gastoObjetivo = m.extra ?? 6500;
    const restante = m.valorInicial - tiempoVal;
    const faltaDescontar = gastoObjetivo - tiempoVal;
    return (
      <div className="la-box">
        <div className="la-billete">Billete: ${m.valorInicial.toLocaleString("es-CO")} · Te devuelven: <strong>${restante.toLocaleString("es-CO")}</strong></div>
        <div className="leccion-barra">
          <div className="leccion-relleno c" style={{ width: `${(restante / m.valorInicial) * 100}%`, transition: "width .25s ease" }} />
        </div>
        <p className="la-cuenta-vivo">Gastado hasta ahora: <strong>${tiempoVal.toLocaleString("es-CO")}</strong> de ${gastoObjetivo.toLocaleString("es-CO")}</p>
        <div className="la-controles">
          <button type="button" className="btn naranja" disabled={faltaDescontar < 2000} onClick={() => {
            const sig = tiempoVal + 2000;
            setTiempoVal(sig);
            if (sig >= gastoObjetivo) celebrar();
            else sonar("pieza");
          }}>Pagar $2.000</button>
          <button type="button" className="btn claro" disabled={faltaDescontar <= 0} onClick={() => {
            const sig = tiempoVal + 500;
            setTiempoVal(sig);
            if (sig >= gastoObjetivo) celebrar();
            else sonar("pieza");
          }}>Pagar $500</button>
        </div>
      </div>
    );
  }

  // ---- 5. Gráficos y tablas ----
  if (m.tipo === "barras_graf") {
    if (m.modo === "tabla") {
      const suma = m.series.reduce((s, item, i) => s + (tocados.includes(i) ? item.meta : 0), 0);
      return (
        <div className="la-box">
          <div className="la-tabla-lista">
            {m.series.map((s, idx) => {
              const sumado = tocados.includes(idx);
              return (
                <button
                  key={s.nombre}
                  type="button"
                  className={`la-tabla-fila ${sumado ? "sumada" : ""}`}
                  disabled={sumado}
                  onClick={() => {
                    const nuevos = [...tocados, idx];
                    setTocados(nuevos);
                    if (nuevos.length >= m.series.length) celebrar();
                    else sonar("pareja");
                  }}
                >
                  <span>{s.nombre}</span>
                  <strong>{s.meta} libros</strong>
                  <span>{sumado ? "Sumado" : "+ Sumar"}</span>
                </button>
              );
            })}
          </div>
          <p className="la-cuenta-vivo">Total leído: <strong>{suma} libros</strong></p>
        </div>
      );
    }

    const s0 = m.series[0];
    const s1 = m.series[1];
    if (m.modo === "lineas") {
      const actual = grafVal || s1.inicial;
      const y1 = 130 - (s0.inicial - 15) * 8;
      const y2 = 130 - (actual - 15) * 8;
      return (
        <div className="la-box">
          <svg className="la-svg" viewBox="0 0 300 160" role="img" aria-label="Gráfico de líneas de temperatura">
            <line x1="40" y1="20" x2="40" y2="130" stroke="#cddce2" strokeWidth="2" />
            <line x1="40" y1="130" x2="260" y2="130" stroke="#cddce2" strokeWidth="2" />
            <line x1="95" y1={y1} x2="215" y2={y2} stroke="#e8722c" strokeWidth="4" />
            <circle cx="95" cy={y1} r="8" fill="#44b9b7" stroke="#0c2237" strokeWidth="2" />
            <text x="95" y={y1 - 12} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0c2237">{s0.inicial}°</text>
            <text x="95" y="148" textAnchor="middle" fontSize="12" fill="#47586b">Lunes</text>
            <circle cx="215" cy={y2} r="9" fill="#e8722c" stroke="#0c2237" strokeWidth="2" />
            <text x="215" y={y2 - 12} textAnchor="middle" fontSize="13" fontWeight="800" fill="#e8722c">{actual}°</text>
            <text x="215" y="148" textAnchor="middle" fontSize="12" fill="#47586b">Martes</text>
          </svg>
          <p className="la-cuenta-vivo">Subida: <strong>+{actual - s0.inicial}°</strong></p>
          <button type="button" className="btn naranja" disabled={actual >= s1.meta} onClick={() => {
            const sig = actual + 1;
            setGrafVal(sig);
            if (sig >= s1.meta) celebrar();
            else sonar("pieza");
          }}>Subir temperatura del martes (+1°)</button>
        </div>
      );
    }

    const valGato = grafVal;
    const maxEscala = Math.max(s0.meta, s1.meta);
    return (
      <div className="la-box">
        <div className="la-barra-fila">
          <span>{s0.nombre}: <strong>{valGato * m.unidadValor}</strong> {m.modo === "pictograma" ? "votos" : ""}</span>
          <div className="leccion-barra">
            <div className="leccion-relleno a" style={{ width: `${(valGato / maxEscala) * 100}%`, transition: "width .25s ease" }} />
          </div>
        </div>
        <div className="la-barra-fila">
          <span>{s1.nombre}: <strong>{s1.meta * m.unidadValor}</strong> {m.modo === "pictograma" ? "votos" : ""}</span>
          <div className="leccion-barra">
            <div className="leccion-relleno c" style={{ width: `${(s1.meta / maxEscala) * 100}%` }} />
          </div>
        </div>
        <button type="button" className="btn naranja" disabled={valGato >= s0.meta} onClick={() => {
          const sig = valGato + 1;
          setGrafVal(sig);
          if (sig >= s0.meta) celebrar();
          else sonar("pieza");
        }}>
          {m.modo === "pictograma" ? `Agregar 1 dibujo (+${m.unidadValor} votos)` : `Subir barra de ${s0.nombre} (+1)`}
        </button>
      </div>
    );
  }

  // ---- 6. Fracción circular / conjunto / 100 / dado ----
  if (m.tipo === "fraccion_circular") {
    if (m.modo === "dado") {
      return (
        <div className="la-box">
          <div className="la-dados">
            {[1, 2, 3, 4, 5, 6].map((cara) => {
              const marcada = tocados.includes(cara);
              return (
                <button
                  key={cara}
                  type="button"
                  className={`la-dado-btn ${marcada ? "ok" : ""}`}
                  aria-pressed={marcada}
                  onClick={() => {
                    if (cara <= 4) {
                      sonar("error");
                      setAvisoToca(`El ${cara} no es mayor que 4. Busca los números más grandes.`);
                      return;
                    }
                    setAvisoToca("");
                    if (marcada) return;
                    const nuevos = [...tocados, cara];
                    setTocados(nuevos);
                    if (nuevos.length >= m.metaPintar) celebrar();
                    else sonar("pareja");
                  }}
                >
                  <svg viewBox="0 0 100 100" width="52" height="52" aria-label={`Dado ${cara}`}>
                    <rect x="4" y="4" width="92" height="92" rx="16" fill={marcada ? "#eef5cc" : "#fff"} stroke={marcada ? "#4d6b00" : "#0c2237"} strokeWidth="5" />
                    {PUNTOS_DADO[cara].map(([px, py], i) => <circle key={i} cx={px} cy={py} r="8" fill="#0c2237" />)}
                  </svg>
                </button>
              );
            })}
          </div>
          {avisoToca && <p className="la-aviso-suave">{avisoToca}</p>}
          <p className="la-cuenta-vivo">Caras favorables marcadas: <strong>{tocados.length}/6</strong></p>
        </div>
      );
    }

    if (m.modo === "cuadricula100") {
      return (
        <div className="la-box">
          <div className="la-bloques-100">
            {[0, 1, 2, 3].map((b) => {
              const activo = tocados.includes(b);
              return (
                <button
                  key={b}
                  type="button"
                  className={`la-cuarto-100 ${activo ? "pintado" : ""}`}
                  aria-label={`Bloque ${b + 1} de 25 %`}
                  aria-pressed={activo}
                  onClick={() => {
                    if (activo) return;
                    const nuevos = [...tocados, b];
                    setTocados(nuevos);
                    if (nuevos.length >= m.metaPintar) celebrar();
                    else sonar("pieza");
                  }}
                >
                  {Array.from({ length: 25 }, (_, i) => <span key={i} />)}
                </button>
              );
            })}
          </div>
          <p className="la-cuenta-vivo">Porcentaje pintado: <strong>{tocados.length * 25} %</strong></p>
        </div>
      );
    }

    if (m.modo === "conjunto") {
      const porGrupo = Math.round((m.totalCantidad ?? 12) / m.totalPartes);
      return (
        <div className="la-box">
          <div className="la-grupos-galletas">
            {Array.from({ length: m.totalPartes }, (_, g) => {
              const elegido = tocados.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  className={`la-grupo-galleta ${elegido ? "elegido" : ""}`}
                  aria-pressed={elegido}
                  onClick={() => {
                    if (elegido) return;
                    const nuevos = [...tocados, g];
                    setTocados(nuevos);
                    if (nuevos.length >= m.metaPintar) celebrar();
                    else sonar("pareja");
                  }}
                >
                  <div className="la-galletas-mini">
                    {Array.from({ length: porGrupo }, (__, j) => <span key={j} />)}
                  </div>
                  <small>Grupo {g + 1}</small>
                </button>
              );
            })}
          </div>
          <p className="la-cuenta-vivo">
            Tomaste <strong>{tocados.length}/{m.totalPartes}</strong> grupos = <strong>{tocados.length * porGrupo}</strong> galletas
          </p>
        </div>
      );
    }

    // pizza / encuesta (círculo SVG)
    const cx = 110, cy = 110, r = 90;
    const sectores = Array.from({ length: m.totalPartes }, (_, i) => {
      const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / m.totalPartes;
      const a2 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / m.totalPartes;
      return { i, d: sectorSvg(cx, cy, r, a1, a2) };
    });
    const textoCuenta = m.modo === "encuesta" && m.totalCantidad
      ? `${tocados.length}/${m.totalPartes} del círculo = ${Math.round((tocados.length * m.totalCantidad) / m.totalPartes)} niños`
      : `Marcadas: ${tocados.length} · Quedan: ${m.totalPartes - tocados.length} de ${m.totalPartes}`;
    return (
      <div className="la-box">
        <svg className="la-svg" width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="Círculo de fracciones">
          {sectores.map(({ i, d }) => {
            const pintado = tocados.includes(i);
            return (
              <path
                key={i}
                d={d}
                className="la-svg-clic"
                role="button"
                tabIndex={0}
                aria-label={`Porción ${i + 1} de ${m.totalPartes}`}
                fill={pintado ? "#e7396d" : "#eef6f7"}
                stroke="#0c2237"
                strokeWidth="3"
                onClick={() => {
                  if (pintado) return;
                  const nuevos = [...tocados, i];
                  setTocados(nuevos);
                  if (nuevos.length >= m.metaPintar) celebrar();
                  else sonar("pieza");
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  if (pintado) return;
                  const nuevos = [...tocados, i];
                  setTocados(nuevos);
                  if (nuevos.length >= m.metaPintar) celebrar();
                  else sonar("pieza");
                }}
              />
            );
          })}
        </svg>
        <p className="la-cuenta-vivo"><strong>{textoCuenta}</strong></p>
      </div>
    );
  }

  // ---- 7. Área malla ----
  if (m.tipo === "area_malla") {
    const areaTotal = m.base * m.altura;
    const areaTri = areaTotal / 2;
    return (
      <div className="la-box">
        <svg className="la-svg" viewBox="0 0 280 180" role="img" aria-label={`Rectángulo de ${m.base} por ${m.altura}`}>
          <rect x="20" y="16" width="240" height="144" fill="#44b9b7" fillOpacity="0.32" stroke="#0c2237" strokeWidth="3" />
          {Array.from({ length: m.base - 1 }, (_, i) => {
            const x = 20 + ((i + 1) * 240) / m.base;
            return <line key={i} x1={x} y1="16" x2={x} y2="160" stroke="#0c2237" strokeOpacity="0.25" />;
          })}
          {Array.from({ length: m.altura - 1 }, (_, j) => {
            const y = 16 + ((j + 1) * 144) / m.altura;
            return <line key={j} x1="20" y1={y} x2="260" y2={y} stroke="#0c2237" strokeOpacity="0.25" />;
          })}
          {partido && (
            <>
              <polygon points="20,160 260,160 260,16" fill="#e8722c" fillOpacity="0.72" />
              <line x1="20" y1="160" x2="260" y2="16" stroke="#0c2237" strokeWidth="4" strokeDasharray="8 5" />
            </>
          )}
        </svg>
        <p className="la-cuenta-vivo">
          {partido ? <>Cada triángulo mide <strong>{areaTri} {m.unidad}</strong> (la mitad de {areaTotal})</> : <>Rectángulo completo: <strong>{areaTotal} {m.unidad}</strong></>}
        </p>
        <button
          type="button"
          className="btn naranja"
          onClick={() => {
            const sig = !partido;
            setPartido(sig);
            if (sig) celebrar();
            else sonar("pieza");
          }}
        >
          {partido ? "Ver rectángulo entero" : "Partir por la diagonal"}
        </button>
      </div>
    );
  }

  // ---- 8. Cubos 3D ----
  const porCapa = m.largo * m.ancho;
  return (
    <div className="la-box">
      <div className="la-cubos-torre">
        {Array.from({ length: capas }, (_, c) => (
          <div key={c} className="la-cubos-piso frase-entra">
            <span>Piso {capas - c}: {m.largo} × {m.ancho} = {porCapa} cubos</span>
          </div>
        ))}
      </div>
      <p className="la-cuenta-vivo">Volumen actual: <strong>{capas * porCapa} cubos</strong> ({capas} de {m.metaCapas} pisos)</p>
      <div className="la-controles">
        <button type="button" className="btn claro" disabled={capas <= 1} onClick={() => { sonar("pieza"); setCapas((k) => Math.max(1, k - 1)); }}>Quitar piso</button>
        <button type="button" className="btn naranja" disabled={capas >= m.metaCapas} onClick={() => {
          const sig = capas + 1;
          setCapas(sig);
          if (sig >= m.metaCapas) celebrar();
          else sonar("pieza");
        }}>Agregar piso (+{porCapa} cubos)</button>
      </div>
    </div>
  );
}

export function LeccionAnimada({
  leccion,
  nombreEstudiante,
  onTerminar,
  volverHref = "/inicio",
  volverTexto = "←",
  modoMuestra = false,
  estrellas = 0,
  racha = 0,
  etapa = "primaria",
  color,
}: {
  leccion: LeccionPrimaria;
  nombreEstudiante?: string;
  onTerminar?: () => void;
  volverHref?: string;
  volverTexto?: string;
  modoMuestra?: boolean;
  estrellas?: number;
  racha?: number;
  etapa?: Etapa;
  color?: string | null;
}) {
  const [estacion, setEstacion] = useState<Estacion>("mira");
  const [tocaListo, setTocaListo] = useState(false);
  const [pasoDescubre, setPasoDescubre] = useState(1);
  const [salto, setSalto] = useState<Salto | null>(null);
  const cuerpoRef = useRef<HTMLElement>(null);
  const guiaRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    cuerpoRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [estacion, pasoDescubre]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [estacion]);

  const progreso = estacion === "mira" ? 20 : estacion === "toca" ? (tocaListo ? 62 : 42) : 68 + pasoDescubre * 10;

  function hablarGuia() {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !guiaRef.current) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(guiaRef.current.textContent ?? "");
    u.lang = "es-CO";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  function avanzar() {
    if (estacion === "mira") {
      sonar("salto");
      setSalto({ titulo: "Ahora toca y prueba", detalle: leccion.titulo, antes: 20, despues: 42 });
      setEstacion("toca");
      return;
    }
    if (estacion === "toca") {
      if (!tocaListo) return;
      sonar("salto");
      setSalto({ titulo: "Ya viste cómo funciona", detalle: "Mira la regla en 3 pasos", antes: 62, despues: 76 });
      setEstacion("descubre");
      setPasoDescubre(1);
      return;
    }
    if (pasoDescubre < leccion.descubre.pasos.length) {
      sonar("pieza");
      setPasoDescubre((p) => p + 1);
      return;
    }
    if (onTerminar) {
      sonar("salto");
      onTerminar();
    }
  }

  function retroceder() {
    if (estacion === "toca") {
      setEstacion("mira");
    } else if (estacion === "descubre") {
      if (pasoDescubre > 1) setPasoDescubre((p) => p - 1);
      else setEstacion("toca");
    }
  }

  const textoGuia =
    estacion === "mira"
      ? `${nombreEstudiante ? `Hola ${nombreEstudiante}. ` : ""}${leccion.mira.guia}`
      : estacion === "toca"
        ? (tocaListo ? leccion.toca.guiaLogro : leccion.toca.guiaInicio)
        : `Paso ${pasoDescubre} de 3: ${leccion.descubre.pasos[pasoDescubre - 1]}`;

  const ctaTexto =
    estacion === "mira"
      ? "Probar con mis manos"
      : estacion === "toca"
        ? (tocaListo ? "Ver la regla" : leccion.toca.metaTexto)
        : pasoDescubre < 3
          ? "Siguiente paso"
          : modoMuestra
            ? "Volver a empezar"
            : "Empezar los retos";

  return (
    <Sonoro etapa={etapa} color={color} className="juego-shell la-shell">
      {salto && <Transicion salto={salto} alTerminar={() => setSalto(null)} />}
      <header className="juego-hud">
        <Link className="juego-salir" href={volverHref} aria-label="Volver">{volverTexto}</Link>
        <div className="juego-progreso" role="progressbar" aria-label="Avance de la lección" aria-valuenow={progreso} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${progreso}%` }} />
        </div>
        <div className="juego-marcas">
          <BotonSonido />
          <span className="juego-dato" aria-label={`Estrellas: ${estrellas}`}>★ {estrellas}</span>
          {etapa !== "peques" && <span className="juego-dato" aria-label={`Racha: ${racha}`}>☀ {racha}d</span>}
        </div>
      </header>

      <main ref={cuerpoRef} className="juego-cuerpo">
        <div className="juego-paso la-paso">
          <div className="leccion-guia la-guia">
            <div className="leccion-cara">
              <ExploradorSvg expresion={tocaListo || estacion === "descubre" ? "feliz" : estacion === "toca" ? "pensando" : "saludo"} tamano={56} />
            </div>
            <p ref={guiaRef} aria-live="polite">{textoGuia}</p>
            <button type="button" className="leccion-voz" onClick={hablarGuia} aria-label="Escuchar la explicación" title="Escuchar">
              <IconoBocina />
            </button>
          </div>

          <section className={`tarjeta la-escenario c-${leccion.color}`}>
            <p className="nota">{leccion.grado}° · {leccion.titulo}</p>

            {estacion === "mira" && (
              <div className="la-mira">
                <p className="la-destacado">{leccion.mira.destacado}</p>
                <div className="la-estaciones-mini">
                  <span className="activo">1. Mira</span>
                  <span>2. Toca</span>
                  <span>3. Regla</span>
                </div>
              </div>
            )}

            {estacion === "toca" && (
              <EscenarioManipulable
                key={leccion.skill}
                m={leccion.toca.manipulable}
                listo={tocaListo}
                alCompletar={() => setTocaListo(true)}
              />
            )}

            {estacion === "descubre" && (
              <div className="la-descubre">
                <ol className="pasos">
                  {leccion.descubre.pasos.slice(0, pasoDescubre).map((p, i) => (
                    <li key={i} className="frase-entra">{p}</li>
                  ))}
                </ol>
                {pasoDescubre === 3 && (
                  <aside className="la-regla frase-entra">
                    <strong>Idea para recordar:</strong> {leccion.descubre.regla}
                  </aside>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className={`juego-pie ${estacion === "toca" && tocaListo ? "hoja bien" : ""}`}>
        {estacion === "toca" && tocaListo && (
          <p className="hoja-titulo" role="status">✓ ¡Lo descubriste tocando!</p>
        )}
        <div className="juego-pie-in la-pie-acciones">
          {estacion !== "mira" && (
            <button type="button" className="btn claro" onClick={retroceder}>Atrás</button>
          )}
          <button
            type="button"
            className="btn naranja juego-cta"
            disabled={estacion === "toca" && !tocaListo}
            onClick={() => {
              if (estacion === "descubre" && pasoDescubre === 3 && modoMuestra && !onTerminar) {
                sonar("salto");
                setEstacion("mira");
                setTocaListo(false);
                setPasoDescubre(1);
                return;
              }
              avanzar();
            }}
          >
            {ctaTexto}
          </button>
        </div>
      </footer>
    </Sonoro>
  );
}
