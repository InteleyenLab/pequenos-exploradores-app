"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ajustarMinutos,
  analizarFraccion,
  evaluarMultiplicacion,
  explicarMultiplicacion,
  formatearFraccionTexto,
  formatearTiempo,
  generarTabla,
  HERRAMIENTAS_GRATIS,
  herramientaPorSlug,
  MINUTOS_MAX,
  MINUTOS_MIN,
  operarFracciones,
  PRESETS_MINUTOS,
  restanteMs,
  type OperacionFraccion,
  type SlugHerramienta,
} from "../../../../lib/herramientas.ts";
import { FraccionVertical } from "../../../componentes/mate.tsx";
import "../aprende.css";

function MarcoHerramienta({
  slug,
  children,
}: {
  slug: SlugHerramienta;
  children: ReactNode;
}) {
  const actual = herramientaPorSlug(slug) ?? HERRAMIENTAS_GRATIS[0];
  return (
    <div className="herramienta-shell">
      <header className="aprende-top">
        <div className="aprende-top-fila">
          <Link className="aprende-salir" href="/aprende">← Aprende</Link>
          <span className="aprende-titulo">{actual.titulo}</span>
          <span className="her-etiqueta-libre">Sin registro</span>
        </div>
        <nav className="her-nav" aria-label="Herramientas de estudio">
          {HERRAMIENTAS_GRATIS.map((h) => (
            <Link
              key={h.slug}
              href={`/aprende/herramientas/${h.slug}`}
              className={`her-pill ${h.slug === slug ? "activa" : ""}`}
              aria-current={h.slug === slug ? "page" : undefined}
            >
              <span aria-hidden="true">{h.icono}</span> {h.titulo.split(" ")[0]}
            </Link>
          ))}
        </nav>
      </header>
      <main className="her-cuerpo">
        {children}
      </main>
    </div>
  );
}

const leerEntero = (texto: string): number => {
  const t = texto.trim();
  if (t === "" || t === "-" || t === "−") return Number.NaN;
  return Number(t.replace("−", "-"));
};

const cambiarSignoTexto = (v: string) => {
  const limpio = v.trim();
  if (!limpio) return "-";
  return limpio.startsWith("-") || limpio.startsWith("−") ? limpio.slice(1) : `-${limpio}`;
};

// ---- 1. Tablas de multiplicar ----

export function HerramientaTablas() {
  const [modo, setModo] = useState<"explorar" | "practicar">("explorar");
  const [tabla, setTabla] = useState(4);
  const [factor, setFactor] = useState(3);

  const [filtroTabla, setFiltroTabla] = useState<number | "todas">("todas");
  const [reto, setReto] = useState<{ a: number; b: number }>({ a: 6, b: 7 });
  const [resp, setResp] = useState("");
  const [fb, setFb] = useState<{ valido: boolean; acierto: boolean; mensaje: string } | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const contado = useRef(false);

  const filas = generarTabla(tabla);
  const nuevoReto = (sel: number | "todas" = filtroTabla) => {
    const a = sel === "todas" ? Math.floor(Math.random() * 12) + 1 : sel;
    const b = Math.floor(Math.random() * 13);
    contado.current = false;
    setReto({ a, b });
    setResp("");
    setFb(null);
  };

  function revisar(e: FormEvent) {
    e.preventDefault();
    const r = evaluarMultiplicacion(reto.a, reto.b, leerEntero(resp));
    setFb(r);
    if (r.acierto && !contado.current) {
      contado.current = true;
      setAciertos((n) => n + 1);
    }
  }

  return (
    <MarcoHerramienta slug="tablas">
      <div className="her-tabs" role="tablist" aria-label="Modo de tablas">
        <button type="button" role="tab" aria-selected={modo === "explorar"} className={`ap-btn ${modo === "explorar" ? "" : "claro"}`} onClick={() => setModo("explorar")}>
          Explorar
        </button>
        <button type="button" role="tab" aria-selected={modo === "practicar"} className={`ap-btn ${modo === "practicar" ? "" : "claro"}`} onClick={() => setModo("practicar")}>
          Practicar ({aciertos})
        </button>
      </div>

      {modo === "explorar" ? (
        <section className="aprende-escenario">
          <div>
            <p className="her-subtitulo">Elige la tabla</p>
            <div className="her-numeros" role="group" aria-label="Elegir tabla del 0 al 12">
              {Array.from({ length: 13 }, (_, n) => (
                <button
                  key={n}
                  type="button"
                  className={`her-num-btn ${tabla === n ? "activo" : ""}`}
                  aria-pressed={tabla === n}
                  onClick={() => setTabla(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="her-tabla-grid">
            <div className="her-lista-filas" role="group" aria-label={`Tabla del ${tabla}`}>
              {filas.map((f) => (
                <button
                  key={f.b}
                  type="button"
                  className={`her-fila-btn ${factor === f.b ? "activa" : ""}`}
                  aria-pressed={factor === f.b}
                  onClick={() => setFactor(f.b)}
                >
                  <span>{f.a} × {f.b}</span>
                  <strong>= {f.producto}</strong>
                </button>
              ))}
            </div>

            <div className="her-visual-card">
              <p className="ap-mate">{tabla} × {factor} = {tabla * factor}</p>
              {tabla > 0 && factor > 0 ? (
                <div
                  className="her-matriz"
                  style={{ gridTemplateColumns: `repeat(${factor}, minmax(0, 26px))` }}
                  aria-label={`Arreglo de ${tabla} filas por ${factor} columnas`}
                >
                  {Array.from({ length: tabla * factor }, (_, i) => (
                    <span key={i} className={`her-punto ${Math.floor(i / factor) % 2 === 0 ? "par" : "impar"}`} />
                  ))}
                </div>
              ) : (
                <p className="her-vacio">0 grupos o grupos de 0 elementos: no hay cuadritos para contar.</p>
              )}
              <p className="her-explica">{explicarMultiplicacion(tabla, factor)}</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="aprende-escenario">
          <div>
            <p className="her-subtitulo">Practicar con:</p>
            <div className="her-numeros">
              <button
                type="button"
                className={`her-num-btn ${filtroTabla === "todas" ? "activo" : ""}`}
                onClick={() => { setFiltroTabla("todas"); nuevoReto("todas"); }}
              >
                Todas
              </button>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`her-num-btn ${filtroTabla === n ? "activo" : ""}`}
                  onClick={() => { setFiltroTabla(n); nuevoReto(n); }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <p className="ap-mate her-reto">{reto.a} × {reto.b} = ?</p>
          <form className="ap-form-num" onSubmit={revisar} autoComplete="off">
            <input
              className="ap-input"
              inputMode="numeric"
              value={resp}
              onChange={(e) => setResp(e.target.value)}
              aria-label={`Resultado de ${reto.a} por ${reto.b}`}
            />
            <button type="submit" className="ap-btn naranja">Revisar</button>
            <button type="button" className="ap-btn claro" onClick={() => nuevoReto()}>Otra</button>
          </form>
          {fb && (
            <div className={`ap-feedback ${fb.acierto ? "bien" : "mal"}`} role="status">
              {fb.mensaje}
            </div>
          )}
        </section>
      )}
    </MarcoHerramienta>
  );
}

// ---- 2. Laboratorio de fracciones ----

function FraccionMostrar({ n, d }: { n: number; d: number }) {
  if (d === 0) return <span>indefinida</span>;
  const neg = (n < 0) !== (d < 0);
  const absN = Math.abs(n);
  const absD = Math.abs(d);
  if (absN === 0) return <span>0</span>;
  if (absD === 1) return <span>{neg ? `−${absN}` : absN}</span>;
  return <FraccionVertical num={absN} den={absD} negativo={neg} />;
}

export function HerramientaFracciones() {
  const [modo, setModo] = useState<"explorar" | "operar">("explorar");

  const [numTxt, setNumTxt] = useState("-7");
  const [denTxt, setDenTxt] = useState("4");

  const [op, setOp] = useState<OperacionFraccion>("sumar");
  const [aTxt, setATxt] = useState("1");
  const [bTxt, setBTxt] = useState("2");
  const [cTxt, setCTxt] = useState("-1");
  const [dTxt, setDTxt] = useState("4");

  const analisis = analizarFraccion(leerEntero(numTxt), leerEntero(denTxt));
  const opRes = operarFracciones(leerEntero(aTxt), leerEntero(bTxt), leerEntero(cTxt), leerEntero(dTxt), op);

  const ajustarCampo = (actual: string, set: (v: string) => void, delta: number) => {
    const n = leerEntero(actual);
    const base = Number.isInteger(n) ? n : 1;
    set(String(base + delta));
  };

  return (
    <MarcoHerramienta slug="fracciones">
      <div className="her-tabs" role="tablist" aria-label="Modo de fracciones">
        <button type="button" role="tab" aria-selected={modo === "explorar"} className={`ap-btn ${modo === "explorar" ? "" : "claro"}`} onClick={() => setModo("explorar")}>
          Explorar fracción
        </button>
        <button type="button" role="tab" aria-selected={modo === "operar"} className={`ap-btn ${modo === "operar" ? "" : "claro"}`} onClick={() => setModo("operar")}>
          Operar y comparar
        </button>
      </div>

      {modo === "explorar" ? (
        <section className="aprende-escenario">
          <div className="her-frac-editor">
            <div className="her-frac-campo">
              <label htmlFor="frac-num">Numerador</label>
              <div className="ap-fila-controles">
                <button type="button" className="ap-btn suave" onClick={() => ajustarCampo(numTxt, setNumTxt, -1)} aria-label="Restar 1 al numerador">−</button>
                <input id="frac-num" className="ap-input" inputMode="numeric" value={numTxt} onChange={(e) => setNumTxt(e.target.value)} />
                <button type="button" className="ap-btn suave" onClick={() => ajustarCampo(numTxt, setNumTxt, 1)} aria-label="Sumar 1 al numerador">+</button>
                <button type="button" className="ap-btn claro" onClick={() => setNumTxt(cambiarSignoTexto(numTxt))} aria-label="Cambiar signo del numerador">±</button>
              </div>
            </div>

            <div className="her-frac-campo">
              <label htmlFor="frac-den">Denominador</label>
              <div className="ap-fila-controles">
                <button type="button" className="ap-btn suave" onClick={() => ajustarCampo(denTxt, setDenTxt, -1)} aria-label="Restar 1 al denominador">−</button>
                <input id="frac-den" className="ap-input" inputMode="numeric" value={denTxt} onChange={(e) => setDenTxt(e.target.value)} />
                <button type="button" className="ap-btn suave" onClick={() => ajustarCampo(denTxt, setDenTxt, 1)} aria-label="Sumar 1 al denominador">+</button>
                <button type="button" className="ap-btn claro" onClick={() => setDenTxt(cambiarSignoTexto(denTxt))} aria-label="Cambiar signo del denominador">±</button>
              </div>
            </div>
          </div>

          {!analisis.ok ? (
            <div className="ap-feedback mal" role="status">{analisis.error}</div>
          ) : (
            <div className="her-frac-resultado">
              <div className="her-frac-vista">
                <span className="her-frac-grande">
                  <FraccionMostrar n={analisis.numReducido} d={analisis.denReducido} />
                </span>
                <div>
                  <p><strong>{analisis.descripcionTipo}</strong></p>
                  {analisis.notaSigno && <p className="nota">{analisis.notaSigno}</p>}
                  {analisis.simplificada && (
                    <p>
                      Simplificada desde {formatearFraccionTexto(analisis.numNorm, analisis.denNorm, true)} hasta{" "}
                      <strong>{formatearFraccionTexto(analisis.numReducido, analisis.denReducido)}</strong>
                    </p>
                  )}
                  {analisis.mixto && (
                    <p>Número mixto: <strong>{analisis.mixto.explicacion}</strong></p>
                  )}
                  <p>
                    Decimal: <strong>{analisis.decimalTexto}</strong> · Porcentaje: <strong>{analisis.porcentajeTexto}</strong>
                  </p>
                </div>
              </div>

              {analisis.numReducido === 0 ? (
                <p className="her-vacio">0 partes pintadas de {analisis.denNorm}: vale exactamente 0.</p>
              ) : Math.abs(analisis.numReducido) <= 4 * analisis.denReducido && analisis.denReducido <= 16 ? (
                <div className="her-barras-lista" aria-label={`Dibujo de ${formatearFraccionTexto(analisis.numReducido, analisis.denReducido)}`}>
                  {(() => {
                    const totalEnteros = Math.max(1, Math.ceil(Math.abs(analisis.numReducido) / analisis.denReducido));
                    const pintadasTotal = Math.abs(analisis.numReducido);
                    const cls = analisis.numReducido < 0 ? "a" : "c";
                    return Array.from({ length: totalEnteros }, (_, bIdx) => {
                      const inicio = bIdx * analisis.denReducido;
                      const pintadas = Math.max(0, Math.min(analisis.denReducido, pintadasTotal - inicio));
                      return (
                        <div key={bIdx} className="ap-barra">
                          {Array.from({ length: analisis.denReducido }, (_, pIdx) => (
                            <div key={pIdx} className={`ap-pieza ${pIdx < pintadas ? cls : ""}`} />
                          ))}
                        </div>
                      );
                    });
                  })()}
                  <p className="nota">
                    {analisis.numReducido < 0
                      ? "Color rosado: indica cantidad negativa (por debajo de 0)."
                      : "Color turquesa: indica cantidad positiva."}
                  </p>
                </div>
              ) : (
                <p className="nota">El dibujo en barras se muestra hasta 4 enteros y denominador 16 para que quepa claro en celular.</p>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="aprende-escenario">
          <div className="her-operar-fila">
            <div className="ap-caja-frac">
              <div className="ap-fila-controles">
                <input className="ap-input" inputMode="numeric" value={aTxt} onChange={(e) => setATxt(e.target.value)} aria-label="Numerador primera fracción" />
                <button type="button" className="ap-btn suave" onClick={() => setATxt(cambiarSignoTexto(aTxt))} aria-label="Signo primera fracción">±</button>
              </div>
              <hr />
              <input className="ap-input" inputMode="numeric" value={bTxt} onChange={(e) => setBTxt(e.target.value)} aria-label="Denominador primera fracción" />
            </div>

            <div className="her-ops" role="group" aria-label="Elegir operación">
              {([
                ["sumar", "+"],
                ["restar", "−"],
                ["multiplicar", "×"],
                ["dividir", "÷"],
                ["comparar", "Comparar"],
              ] as const).map(([clave, etiqueta]) => (
                <button
                  key={clave}
                  type="button"
                  className={`her-op-btn ${op === clave ? "activa" : ""}`}
                  aria-pressed={op === clave}
                  onClick={() => setOp(clave)}
                >
                  {etiqueta}
                </button>
              ))}
            </div>

            <div className="ap-caja-frac">
              <div className="ap-fila-controles">
                <input className="ap-input" inputMode="numeric" value={cTxt} onChange={(e) => setCTxt(e.target.value)} aria-label="Numerador segunda fracción" />
                <button type="button" className="ap-btn suave" onClick={() => setCTxt(cambiarSignoTexto(cTxt))} aria-label="Signo segunda fracción">±</button>
              </div>
              <hr />
              <input className="ap-input" inputMode="numeric" value={dTxt} onChange={(e) => setDTxt(e.target.value)} aria-label="Denominador segunda fracción" />
            </div>
          </div>

          {!opRes.ok ? (
            <div className="ap-feedback mal" role="status">{opRes.error}</div>
          ) : (
            <div className="her-frac-resultado" role="status">
              <p className="ap-mate">{opRes.resumen}</p>
              {"resultado" in opRes && (
                <p className="ap-centro">
                  Decimal: <strong>{opRes.resultado.decimalTexto}</strong>
                  {opRes.resultado.mixto ? ` · Mixto: ${opRes.resultado.mixto.explicacion}` : ""}
                </p>
              )}
              <ul className="her-pasos">
                {opRes.pasos.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          )}
        </section>
      )}
    </MarcoHerramienta>
  );
}

// ---- 3. Cronómetro de estudio ----

function sonarCampanaSuave() {
  if (typeof window === "undefined") return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
    setTimeout(() => { void ctx.close(); }, 800);
  } catch {
    // Silencioso si el navegador bloquea el audio
  }
}

export function HerramientaCronometro() {
  const [modo, setModo] = useState<"temporizador" | "cronometro">("temporizador");

  // Temporizador
  const [minutos, setMinutos] = useState(5);
  const [tempoRestanteMs, setTempoRestanteMs] = useState(5 * 60_000);
  const [tempoActivo, setTempoActivo] = useState(false);
  const [avisoSonoro, setAvisoSonoro] = useState(true);
  const [terminado, setTerminado] = useState(false);
  const finRef = useRef(0);

  // Cronómetro ascendente
  const [cronoMs, setCronoMs] = useState(0);
  const [cronoActivo, setCronoActivo] = useState(false);
  const [vueltas, setVueltas] = useState<string[]>([]);
  const inicioCronoRef = useRef(0);

  const avisoRef = useRef(avisoSonoro);
  useEffect(() => {
    avisoRef.current = avisoSonoro;
  }, [avisoSonoro]);

  useEffect(() => {
    if (!tempoActivo) return;
    finRef.current = Date.now() + tempoRestanteMs;
    const id = setInterval(() => {
      const falta = restanteMs(finRef.current, Date.now());
      setTempoRestanteMs(falta);
      if (falta <= 0) {
        setTempoActivo(false);
        setTerminado(true);
        if (avisoRef.current) sonarCampanaSuave();
      }
    }, 200);
    return () => clearInterval(id);
  }, [tempoActivo]);

  useEffect(() => {
    if (!cronoActivo) return;
    inicioCronoRef.current = Date.now() - cronoMs;
    const id = setInterval(() => {
      setCronoMs(Math.max(0, Date.now() - inicioCronoRef.current));
    }, 100);
    return () => clearInterval(id);
  }, [cronoActivo]);

  const elegirMinutos = (m: number) => {
    const limpio = ajustarMinutos(m, 0);
    setTempoActivo(false);
    setTerminado(false);
    setMinutos(limpio);
    setTempoRestanteMs(limpio * 60_000);
  };

  const reiniciarTempo = () => {
    setTempoActivo(false);
    setTerminado(false);
    setTempoRestanteMs(minutos * 60_000);
  };

  const totalMs = minutos * 60_000;
  const progreso = totalMs > 0 ? Math.max(0, Math.min(1, tempoRestanteMs / totalMs)) : 0;
  const radio = 70;
  const circ = 2 * Math.PI * radio;

  return (
    <MarcoHerramienta slug="cronometro">
      <div className="her-tabs" role="tablist" aria-label="Modo de reloj">
        <button type="button" role="tab" aria-selected={modo === "temporizador"} className={`ap-btn ${modo === "temporizador" ? "" : "claro"}`} onClick={() => setModo("temporizador")}>
          Temporizador
        </button>
        <button type="button" role="tab" aria-selected={modo === "cronometro"} className={`ap-btn ${modo === "cronometro" ? "" : "claro"}`} onClick={() => setModo("cronometro")}>
          Cronómetro
        </button>
      </div>

      {modo === "temporizador" ? (
        <section className="aprende-escenario her-reloj-caja">
          <div className="her-presets" role="group" aria-label="Duraciones rápidas">
            {PRESETS_MINUTOS.map((m) => (
              <button
                key={m}
                type="button"
                className={`her-num-btn ${minutos === m ? "activo" : ""}`}
                onClick={() => elegirMinutos(m)}
              >
                {m} min
              </button>
            ))}
          </div>

          <div className="her-reloj-svg">
            <svg viewBox="0 0 180 180" width={180} height={180} aria-hidden="true">
              <circle cx={90} cy={90} r={radio} fill="none" stroke="#e3ecef" strokeWidth={12} />
              <circle
                cx={90}
                cy={90}
                r={radio}
                fill="none"
                stroke={terminado ? "#b3cc30" : "#e8722c"}
                strokeWidth={12}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - progreso)}
                transform="rotate(-90 90 90)"
              />
            </svg>
            <div className="her-tiempo" aria-live="off">
              {formatearTiempo(tempoRestanteMs, { redondearArriba: true })}
            </div>
          </div>

          <div className="ap-fila-controles">
            <button type="button" className="ap-btn suave" disabled={tempoActivo || minutos <= MINUTOS_MIN} onClick={() => elegirMinutos(minutos - 1)} aria-label="Restar 1 minuto">
              −1 min
            </button>
            <button
              type="button"
              className="ap-btn naranja"
              onClick={() => {
                if (tempoRestanteMs <= 0) {
                  setTempoRestanteMs(minutos * 60_000);
                  setTerminado(false);
                }
                setTempoActivo((a) => !a);
              }}
            >
              {tempoActivo ? "Pausar" : tempoRestanteMs > 0 && tempoRestanteMs < totalMs ? "Seguir" : "Iniciar"}
            </button>
            <button type="button" className="ap-btn claro" onClick={reiniciarTempo}>Reiniciar</button>
            <button type="button" className="ap-btn suave" disabled={tempoActivo || minutos >= MINUTOS_MAX} onClick={() => elegirMinutos(minutos + 1)} aria-label="Sumar 1 minuto">
              +1 min
            </button>
          </div>

          <div className="ap-fila-controles">
            <button
              type="button"
              className="ap-btn suave"
              aria-pressed={avisoSonoro}
              onClick={() => setAvisoSonoro((s) => !s)}
            >
              {avisoSonoro ? "🔔 Sonido al terminar: sí" : "🔕 Sonido al terminar: no"}
            </button>
          </div>

          {terminado && (
            <div className="ap-feedback bien" role="status">
              <p>¡Tiempo cumplido! Tómate 5 minutos para descansar la vista, estirarte y tomar agua.</p>
              <div className="ap-fila-controles" style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="ap-btn"
                  onClick={() => {
                    elegirMinutos(5);
                    setTempoActivo(true);
                  }}
                >
                  Pausa de 5 min
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="aprende-escenario her-reloj-caja">
          <div className="her-tiempo solo">
            {formatearTiempo(cronoMs, { conDecimas: true })}
          </div>
          <div className="ap-fila-controles">
            <button type="button" className="ap-btn naranja" onClick={() => setCronoActivo((a) => !a)}>
              {cronoActivo ? "Pausar" : cronoMs > 0 ? "Seguir" : "Iniciar"}
            </button>
            <button
              type="button"
              className="ap-btn claro"
              disabled={!cronoActivo && cronoMs === 0}
              onClick={() => setVueltas((vs) => [formatearTiempo(cronoMs, { conDecimas: true }), ...vs])}
            >
              Marcar vuelta
            </button>
            <button
              type="button"
              className="ap-btn suave"
              onClick={() => {
                setCronoActivo(false);
                setCronoMs(0);
                setVueltas([]);
              }}
            >
              Reiniciar
            </button>
          </div>

          {vueltas.length > 0 && (
            <ol className="her-vueltas" aria-label="Vueltas registradas">
              {vueltas.map((t, idx) => (
                <li key={`${idx}-${t}`}>
                  <span>Vuelta {vueltas.length - idx}</span>
                  <strong>{t}</strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </MarcoHerramienta>
  );
}

export function HerramientaGratis({ slug }: { slug: SlugHerramienta }) {
  if (slug === "tablas") return <HerramientaTablas />;
  if (slug === "fracciones") return <HerramientaFracciones />;
  return <HerramientaCronometro />;
}
