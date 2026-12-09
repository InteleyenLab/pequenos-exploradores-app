"use client";

import { useState, type FormEvent } from "react";
import {
  cortesCalzan,
  EJERCICIOS_ECUACIONES,
  EJERCICIOS_ENTEROS,
  EJERCICIOS_FRACCIONES,
  estadoBalanza,
  evaluarEcuacion,
  evaluarEntero,
  evaluarFraccion,
  LECCIONES_GRATIS,
  mcm,
  type ResultadoEcuacion,
  type ResultadoEntero,
  type ResultadoFraccion,
  type SlugLeccion,
} from "../../../lib/aprende.ts";
import { FraccionVertical } from "../../componentes/mate.tsx";
import { MarcoLeccion } from "./marco-leccion.tsx";

const FUENTE_FRACCIONES = ["a", "a", "a", "c", "c"] as const;

function Barra({ total, pintadas, cls }: { total: number; pintadas: number; cls: "a" | "c" }) {
  return (
    <div className="ap-barra">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={`ap-pieza ${i < pintadas ? cls : ""}`} />
      ))}
    </div>
  );
}

function BarraCortada({ den, cortes, cls }: { den: number; cortes: number; cls: "a" | "c" }) {
  if (cortes % den === 0) return <Barra total={cortes} pintadas={cortes / den} cls={cls} />;
  return (
    <div className="ap-barra">
      <div className={`ap-relleno ${cls}`} style={{ width: `${100 / den}%` }} />
      {Array.from({ length: cortes - 1 }, (_, i) => (
        <div key={i} className="ap-corte" style={{ left: `${((i + 1) * 100) / cortes}%` }} />
      ))}
    </div>
  );
}

export function LeccionFracciones() {
  const leccion = LECCIONES_GRATIS[0];
  const siguienteLeccion = LECCIONES_GRATIS[1];
  const [paso, setPaso] = useState(0);
  const [cortes, setCortes] = useState(2);
  const [puestas, setPuestas] = useState<number[]>([]);
  const [parte, setParte] = useState(0);
  const [ex, setEx] = useState(0);
  const [estrellas, setEstrellas] = useState(0);
  const [intentos, setIntentos] = useState(0);
  const [num, setNum] = useState("");
  const [den, setDen] = useState("");
  const [fb, setFb] = useState<ResultadoFraccion | null>(null);

  const ej = EJERCICIOS_FRACCIONES[ex];
  const [a, b, c, d] = ej;
  const m = mcm(b, d);
  const ambosCalzan = cortesCalzan(cortes, 2, 3);
  const juntarListo = puestas.length === 5;
  const resuelto = !!fb?.resuelto;

  const reiniciar = () => {
    setPaso(0);
    setCortes(2);
    setPuestas([]);
    setParte(0);
    setEx(0);
    setEstrellas(0);
    setIntentos(0);
    setNum("");
    setDen("");
    setFb(null);
  };

  function revisar(e: FormEvent) {
    e.preventDefault();
    if (resuelto) return;
    const r = evaluarFraccion(ej, Number(num), Number(den), intentos);
    setFb(r);
    if (!r.valido) return;
    if (r.acierto) setEstrellas((s) => s + 1);
    else setIntentos((n) => n + 1);
  }

  function siguiente() {
    if (paso === 3 && parte < 2) {
      setParte((p) => p + 1);
      return;
    }
    if (paso === 4 && ex < EJERCICIOS_FRACCIONES.length - 1) {
      setEx((i) => i + 1);
      setIntentos(0);
      setNum("");
      setDen("");
      setFb(null);
      return;
    }
    if (paso >= 5) {
      reiniciar();
      return;
    }
    setPaso((p) => p + 1);
  }

  function atras() {
    if (paso === 3 && parte > 0) {
      setParte((p) => p - 1);
      return;
    }
    if (paso <= 4 && paso > 0) {
      if (paso === 4) {
        setIntentos(0);
        setFb(null);
        setNum("");
        setDen("");
      }
      setPaso((p) => (p >= 4 ? 3 : p - 1));
    } else if (paso === 5) {
      setPaso(4);
    }
  }

  const guia =
    paso === 0 ? (
      <>
        Valeria partió su oblea a <b>la mitad</b> y Julián partió otra igual en <b>tercios</b>. Si juntamos sus partes,
        ¿cuánto suman? Primero lo vamos a ver.
      </>
    ) : paso === 1 ? (
      !ambosCalzan ? (
        <>Corta las dos barras en la <b>misma cantidad</b> de pedazos. Toca − y + hasta que ambas calcen justo.</>
      ) : cortes === 6 ? (
        <>¡Lo encontraste! Con <b>6 pedazos</b> las dos barras tienen partes del mismo tamaño.</>
      ) : (
        <>Con {cortes} también calza. ¿Puedes encontrar un número <b>más pequeño</b> que sirva?</>
      )
    ) : paso === 2 ? (
      juntarListo ? (
        <>¡Eso es! Entre los dos juntaron <FraccionVertical num={5} den={6} />: cinco partes de seis.</>
      ) : (
        <>Toca cada ficha para pasarla a la barra de abajo y contar cuántos sextos hay en total.</>
      )
    ) : paso === 3 ? (
      parte === 0 ? (
        <>Mira las barras del comienzo: los pedazos eran de <b>distinto tamaño</b>.</>
      ) : parte === 1 ? (
        <>Al cortar ambas en <b>sextos</b>, no cambia la cantidad: solo cambia el tamaño del corte.</>
      ) : (
        <>Ahora sí contamos los de arriba: <b>3 + 2 = 5</b>. El 6 de abajo solo dice de qué tamaño es cada parte.</>
      )
    ) : paso === 4 ? (
      <>Tu turno ({ex + 1} de {EJERCICIOS_FRACCIONES.length}). Escribe la suma como fracción.</>
    ) : (
      <>¡Terminaste! Ya sabes por qué primero buscamos cortes del mismo tamaño.</>
    );

  const puedeAvanzar =
    paso === 0 ||
    (paso === 1 && ambosCalzan && cortes === 6) ||
    (paso === 2 && juntarListo) ||
    paso === 3 ||
    (paso === 4 && resuelto) ||
    paso >= 5;

  const textoSiguiente =
    paso === 0
      ? "¡A descubrirlo!"
      : paso === 3
        ? parte < 2
          ? "Siguiente paso"
          : "Ahora yo solo"
        : paso === 4
          ? ex < EJERCICIOS_FRACCIONES.length - 1
            ? "Otro reto"
            : "Ver mi logro"
          : paso >= 5
            ? "Empezar de nuevo"
            : "Siguiente";

  return (
    <MarcoLeccion
      leccion={leccion}
      paso={paso}
      claveScroll={`${paso}-${parte}-${ex}`}
      estrellas={estrellas}
      expresionGuia={paso >= 5 || fb?.acierto ? "feliz" : fb && !fb.acierto ? "pensando" : "saludo"}
      guia={guia}
      puedeAvanzar={puedeAvanzar}
      textoSiguiente={textoSiguiente}
      onAtras={atras}
      onSiguiente={siguiente}
      siguienteLeccion={siguienteLeccion}
    >
      {paso === 0 && (
        <>
          <div className="ap-fila">
            <div className="ap-etiqueta"><span>Valeria</span><FraccionVertical num={1} den={2} /></div>
            <Barra total={2} pintadas={1} cls="a" />
          </div>
          <div className="ap-fila">
            <div className="ap-etiqueta"><span>Julián</span><FraccionVertical num={1} den={3} /></div>
            <Barra total={3} pintadas={1} cls="c" />
          </div>
          <p className="ap-centro">Los pedazos <b>no miden lo mismo</b>. Todavía no los podemos sumar directo.</p>
        </>
      )}

      {paso === 1 && (
        <>
          <div className="ap-fila">
            <div className="ap-etiqueta">
              <span>Valeria <FraccionVertical num={1} den={2} /></span>
              <span className={cortes % 2 === 0 ? "ap-ok" : "ap-no"}>
                {cortes % 2 === 0 ? <>✓ calza justo: <FraccionVertical num={cortes / 2} den={cortes} /></> : "✗ queda partido"}
              </span>
            </div>
            <BarraCortada den={2} cortes={cortes} cls="a" />
          </div>
          <div className="ap-fila">
            <div className="ap-etiqueta">
              <span>Julián <FraccionVertical num={1} den={3} /></span>
              <span className={cortes % 3 === 0 ? "ap-ok" : "ap-no"}>
                {cortes % 3 === 0 ? <>✓ calza justo: <FraccionVertical num={cortes / 3} den={cortes} /></> : "✗ queda partido"}
              </span>
            </div>
            <BarraCortada den={3} cortes={cortes} cls="c" />
          </div>
          <div className="ap-fila-controles">
            <button type="button" className="ap-btn claro" onClick={() => setCortes((n) => Math.max(2, n - 1))} aria-label="Menos pedazos">−</button>
            <span className="ap-cuenta">{cortes}</span>
            <button type="button" className="ap-btn claro" onClick={() => setCortes((n) => Math.min(12, n + 1))} aria-label="Más pedazos">+</button>
          </div>
          <p className="ap-centro">pedazos en cada barra</p>
        </>
      )}

      {paso === 2 && (
        <>
          <div className="ap-bandeja">
            {FUENTE_FRACCIONES.map((cls, i) =>
              puestas.includes(i) ? null : (
                <button
                  key={i}
                  type="button"
                  className={`ap-ficha ${cls}`}
                  onClick={() => setPuestas((p) => [...p, i])}
                  aria-label="Pasar un sexto"
                >
                  1/6
                </button>
              ),
            )}
          </div>
          <div className="ap-fila">
            <div className="ap-etiqueta"><span>Entre los dos</span><FraccionVertical num={puestas.length} den={6} /></div>
            <div className="ap-barra">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className={`ap-pieza ${i < puestas.length ? FUENTE_FRACCIONES[puestas[i]] : ""}`} />
              ))}
            </div>
          </div>
        </>
      )}

      {paso === 3 && (
        <>
          {parte === 0 && (
            <>
              <div className="ap-fila">
                <div className="ap-etiqueta"><span>Valeria</span><FraccionVertical num={1} den={2} /></div>
                <Barra total={2} pintadas={1} cls="a" />
              </div>
              <div className="ap-fila">
                <div className="ap-etiqueta"><span>Julián</span><FraccionVertical num={1} den={3} /></div>
                <Barra total={3} pintadas={1} cls="c" />
              </div>
              <div className="ap-mate"><FraccionVertical num={1} den={2} /> + <FraccionVertical num={1} den={3} /></div>
            </>
          )}
          {parte === 1 && (
            <>
              <div className="ap-fila">
                <div className="ap-etiqueta"><span>Valeria</span><span><FraccionVertical num={1} den={2} /> = <FraccionVertical num={3} den={6} /></span></div>
                <Barra total={6} pintadas={3} cls="a" />
              </div>
              <div className="ap-fila">
                <div className="ap-etiqueta"><span>Julián</span><span><FraccionVertical num={1} den={3} /> = <FraccionVertical num={2} den={6} /></span></div>
                <Barra total={6} pintadas={2} cls="c" />
              </div>
              <div className="ap-mate"><FraccionVertical num={3} den={6} /> + <FraccionVertical num={2} den={6} /></div>
            </>
          )}
          {parte === 2 && (
            <>
              <div className="ap-fila">
                <div className="ap-etiqueta"><span>Total</span><FraccionVertical num={5} den={6} /></div>
                <div className="ap-barra">
                  {["a", "a", "a", "c", "c", ""].map((cls, i) => (
                    <div key={i} className={`ap-pieza ${cls}`} />
                  ))}
                </div>
              </div>
              <div className="ap-mate"><FraccionVertical num={3} den={6} /> + <FraccionVertical num={2} den={6} /> = <FraccionVertical num={5} den={6} /></div>
            </>
          )}
          <p className="ap-centro">Paso {parte + 1} de 3</p>
        </>
      )}

      {paso === 4 && (
        <>
          <div className="ap-fila">
            <div className="ap-etiqueta">
              <span>{fb?.mostrarCorte ? <><FraccionVertical num={a} den={b} /> = <FraccionVertical num={(a * m) / b} den={m} /></> : <FraccionVertical num={a} den={b} />}</span>
            </div>
            <Barra total={fb?.mostrarCorte ? m : b} pintadas={fb?.mostrarCorte ? (a * m) / b : a} cls="a" />
          </div>
          <div className="ap-fila">
            <div className="ap-etiqueta">
              <span>{fb?.mostrarCorte ? <><FraccionVertical num={c} den={d} /> = <FraccionVertical num={(c * m) / d} den={m} /></> : <FraccionVertical num={c} den={d} />}</span>
            </div>
            <Barra total={fb?.mostrarCorte ? m : d} pintadas={fb?.mostrarCorte ? (c * m) / d : c} cls="c" />
          </div>
          <form className="ap-form-frac" onSubmit={revisar} autoComplete="off">
            <span><FraccionVertical num={a} den={b} /> + <FraccionVertical num={c} den={d} /> =</span>
            <span className="ap-caja-frac">
              <input className="ap-input" inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value)} aria-label="Numerador" disabled={resuelto} />
              <hr />
              <input className="ap-input" inputMode="numeric" value={den} onChange={(e) => setDen(e.target.value)} aria-label="Denominador" disabled={resuelto} />
            </span>
            <button type="submit" className="ap-btn" disabled={resuelto}>Revisar</button>
          </form>
          {fb && <div className={`ap-feedback ${fb.acierto ? "bien" : "mal"}`} role="status">{fb.mensaje}</div>}
        </>
      )}
    </MarcoLeccion>
  );
}

function RectaEnteros({
  actual,
  inicio,
  saltos,
  objetivo,
}: {
  actual: number;
  inicio?: number;
  saltos?: number;
  objetivo?: number;
}) {
  const x = (n: number) => 24 + ((n + 6) * 472) / 12;
  const pasos = saltos ? Array.from({ length: Math.abs(saltos) }, (_, i) => (inicio ?? 0) + (saltos > 0 ? i : -i)) : [];

  return (
    <svg className="ap-svg" viewBox="0 0 520 120" role="img" aria-label={`Recta numérica con el punto en ${actual}`}>
      <line x1={18} y1={72} x2={502} y2={72} stroke="#0c2237" strokeWidth={3} strokeLinecap="round" />
      <line x1={x(0)} y1={42} x2={x(0)} y2={98} stroke="#44b9b7" strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: 13 }, (_, i) => i - 6).map((n) => (
        <g key={n}>
          <line x1={x(n)} y1={62} x2={x(n)} y2={82} stroke={n === 0 ? "#44b9b7" : "#0c2237"} strokeWidth={n === 0 ? 3.5 : 2} />
          <text x={x(n)} y={102} textAnchor="middle" fontSize={14} fontWeight={n === 0 || n === actual ? 800 : 600} fill={n < 0 ? "#9c1c45" : "#0c2237"}>
            {n}
          </text>
        </g>
      ))}
      {objetivo !== undefined && (
        <circle cx={x(objetivo)} cy={72} r={10} fill="none" stroke="#b3cc30" strokeWidth={3.5} strokeDasharray="4 3" />
      )}
      {pasos.map((desde, idx) => {
        const hasta = desde + (saltos! > 0 ? 1 : -1);
        const x1 = x(desde);
        const x2 = x(hasta);
        const mx = (x1 + x2) / 2;
        return (
          <path
            key={idx}
            d={`M ${x1} 64 Q ${mx} 34 ${x2} 64`}
            fill="none"
            stroke="#e8722c"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        );
      })}
      {inicio !== undefined && (
        <circle cx={x(inicio)} cy={72} r={6} fill="#44b9b7" stroke="#0c2237" strokeWidth={2} />
      )}
      <circle cx={x(actual)} cy={72} r={9} fill="#26348b" stroke="#fff" strokeWidth={2.5} />
      <rect x={x(actual) - 18} y={6} width={36} height={24} rx={8} fill="#26348b" />
      <text x={x(actual)} y={23} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fff">
        {actual > 0 ? `+${actual}` : actual}
      </text>
    </svg>
  );
}

export function LeccionEnteros() {
  const leccion = LECCIONES_GRATIS[1];
  const siguienteLeccion = LECCIONES_GRATIS[2];
  const [paso, setPaso] = useState(0);
  const [piso1, setPiso1] = useState(-2);
  const [piso2, setPiso2] = useState(2);
  const [parte, setParte] = useState(0);
  const [ex, setEx] = useState(0);
  const [estrellas, setEstrellas] = useState(0);
  const [intentos, setIntentos] = useState(0);
  const [resp, setResp] = useState("");
  const [fb, setFb] = useState<ResultadoEntero | null>(null);

  const ej = EJERCICIOS_ENTEROS[ex];
  const resuelto = !!fb?.resuelto;

  const reiniciar = () => {
    setPaso(0);
    setPiso1(-2);
    setPiso2(2);
    setParte(0);
    setEx(0);
    setEstrellas(0);
    setIntentos(0);
    setResp("");
    setFb(null);
  };

  function alternarSigno() {
    setResp((v) => (v.startsWith("-") ? v.slice(1) : `-${v}`));
  }

  function revisar(e: FormEvent) {
    e.preventDefault();
    if (resuelto) return;
    const texto = resp.trim();
    const valor = texto === "" || texto === "-" ? Number.NaN : Number(texto);
    const r = evaluarEntero(ej, valor, intentos);
    setFb(r);
    if (!r.valido) return;
    if (r.acierto) setEstrellas((s) => s + 1);
    else setIntentos((n) => n + 1);
  }

  function siguiente() {
    if (paso === 3 && parte < 2) {
      setParte((p) => p + 1);
      return;
    }
    if (paso === 4 && ex < EJERCICIOS_ENTEROS.length - 1) {
      setEx((i) => i + 1);
      setIntentos(0);
      setResp("");
      setFb(null);
      return;
    }
    if (paso >= 5) {
      reiniciar();
      return;
    }
    setPaso((p) => p + 1);
  }

  function atras() {
    if (paso === 3 && parte > 0) {
      setParte((p) => p - 1);
      return;
    }
    if (paso <= 4 && paso > 0) {
      if (paso === 4) {
        setIntentos(0);
        setResp("");
        setFb(null);
      }
      setPaso((p) => (p >= 4 ? 3 : p - 1));
    } else if (paso === 5) {
      setPaso(4);
    }
  }

  const guia =
    paso === 0 ? (
      <>Un ascensor arranca en el sótano <b>−2</b> y sube <b>5 pisos</b>. ¿En qué piso queda? Veamos la recta.</>
    ) : paso === 1 ? (
      piso1 === 3 ? (
        <>¡Llegaste! Desde <b>−2</b>, al subir 5 pisos pasas por el 0 y quedas en <b>+3</b>.</>
      ) : (
        <>Estás en <b>−2</b>. Toca <b>+1 subir</b> hasta llegar 5 pisos más arriba (piso +3).</>
      )
    ) : paso === 2 ? (
      piso2 === -4 ? (
        <>¡Muy bien! De <b>2</b> bajaste 6 pisos: primero 2 hasta el 0 y otros 4 hacia el sótano (<b>−4</b>).</>
      ) : (
        <>Ahora estás en el piso <b>2</b>. Baja 6 pisos con <b>−1 bajar</b> para cruzar el 0.</>
      )
    ) : paso === 3 ? (
      parte === 0 ? (
        <>Al <b>sumar</b> un número positivo avanzas hacia la derecha; al <b>restarlo</b>, retrocedes hacia la izquierda.</>
      ) : parte === 1 ? (
        <>El <b>0</b> es el punto de referencia. Si lo cruzas, terminas con el signo contrario al del número donde empezaste.</>
      ) : (
        <>Si ya estás debajo de 0 y bajas más (<b>−2 − 3</b>), te alejas más del 0 y llegas a <b>−5</b>.</>
      )
    ) : paso === 4 ? (
      <>Tu turno ({ex + 1} de {EJERCICIOS_ENTEROS.length}). Calcula dónde termina el punto.</>
    ) : (
      <>¡Excelente! Ya sabes moverte a ambos lados del cero sin confundir los signos.</>
    );

  const puedeAvanzar =
    paso === 0 ||
    (paso === 1 && piso1 === 3) ||
    (paso === 2 && piso2 === -4) ||
    paso === 3 ||
    (paso === 4 && resuelto) ||
    paso >= 5;

  const textoSiguiente =
    paso === 0
      ? "¡A moverse!"
      : paso === 3
        ? parte < 2
          ? "Siguiente paso"
          : "Ahora yo solo"
        : paso === 4
          ? ex < EJERCICIOS_ENTEROS.length - 1
            ? "Otro reto"
            : "Ver mi logro"
          : paso >= 5
            ? "Empezar de nuevo"
            : "Siguiente";

  return (
    <MarcoLeccion
      leccion={leccion}
      paso={paso}
      claveScroll={`${paso}-${parte}-${ex}`}
      estrellas={estrellas}
      expresionGuia={paso >= 5 || fb?.acierto ? "feliz" : fb && !fb.acierto ? "pensando" : "saludo"}
      guia={guia}
      puedeAvanzar={puedeAvanzar}
      textoSiguiente={textoSiguiente}
      onAtras={atras}
      onSiguiente={siguiente}
      siguienteLeccion={siguienteLeccion}
    >
      {paso === 0 && (
        <>
          <RectaEnteros actual={-2} objetivo={3} />
          <p className="ap-mate">−2 + 5 = ?</p>
          <p className="ap-centro">Los números negativos van a la izquierda del <b>0</b> y los positivos a la derecha.</p>
        </>
      )}

      {paso === 1 && (
        <>
          <RectaEnteros actual={piso1} inicio={-2} saltos={piso1 - -2} objetivo={3} />
          <div className="ap-fila-controles">
            <button type="button" className="ap-btn claro" onClick={() => setPiso1((n) => Math.max(-6, n - 1))}>−1 bajar</button>
            <button type="button" className="ap-btn naranja" onClick={() => setPiso1((n) => Math.min(6, n + 1))}>+1 subir</button>
            <button type="button" className="ap-btn suave" onClick={() => setPiso1(-2)}>Reiniciar</button>
          </div>
          <p className="ap-centro">Piso actual: <b>{piso1}</b> {piso1 === 3 ? "✓ (subiste 5)" : ""}</p>
        </>
      )}

      {paso === 2 && (
        <>
          <RectaEnteros actual={piso2} inicio={2} saltos={piso2 - 2} objetivo={-4} />
          <div className="ap-fila-controles">
            <button type="button" className="ap-btn naranja" onClick={() => setPiso2((n) => Math.max(-6, n - 1))}>−1 bajar</button>
            <button type="button" className="ap-btn claro" onClick={() => setPiso2((n) => Math.min(6, n + 1))}>+1 subir</button>
            <button type="button" className="ap-btn suave" onClick={() => setPiso2(2)}>Reiniciar</button>
          </div>
          <p className="ap-centro">2 − 6 → estás en <b>{piso2}</b> {piso2 === -4 ? "✓ (bajaste 6)" : ""}</p>
        </>
      )}

      {paso === 3 && (
        <>
          {parte === 0 && (
            <>
              <RectaEnteros actual={3} inicio={-2} saltos={5} />
              <p className="ap-mate">−2 + 5 = 3</p>
            </>
          )}
          {parte === 1 && (
            <>
              <RectaEnteros actual={-4} inicio={2} saltos={-6} />
              <p className="ap-mate">2 − 6 = −4</p>
            </>
          )}
          {parte === 2 && (
            <>
              <RectaEnteros actual={-5} inicio={-2} saltos={-3} />
              <p className="ap-mate">−2 − 3 = −5</p>
            </>
          )}
          <p className="ap-centro">Paso {parte + 1} de 3</p>
        </>
      )}

      {paso === 4 && (
        <>
          <RectaEnteros
            actual={fb?.resuelto && fb.correcta !== undefined ? fb.correcta : ej.inicio}
            inicio={ej.inicio}
            saltos={fb?.mostrarSaltos ? ej.cambio : undefined}
          />
          <p className="ap-mate">{ej.enunciado} = ?</p>
          <form className="ap-form-num" onSubmit={revisar} autoComplete="off">
            <button
              type="button"
              className="ap-btn suave"
              onClick={alternarSigno}
              disabled={resuelto}
              aria-label="Cambiar signo negativo o positivo"
            >
              ± signo
            </button>
            <input
              className="ap-input"
              inputMode="numeric"
              value={resp}
              onChange={(e) => setResp(e.target.value)}
              aria-label="Resultado entero"
              disabled={resuelto}
            />
            <button type="submit" className="ap-btn" disabled={resuelto}>Revisar</button>
          </form>
          {fb && <div className={`ap-feedback ${fb.acierto ? "bien" : "mal"}`} role="status">{fb.mensaje}</div>}
        </>
      )}
    </MarcoLeccion>
  );
}

function BalanzaSvg({
  izqCajas,
  izqPesas,
  derPesas,
  inclinacion,
}: {
  izqCajas: number;
  izqPesas: number;
  derPesas: number;
  inclinacion: "equilibrio" | "izquierda" | "derecha";
}) {
  const angulo = inclinacion === "equilibrio" ? 0 : inclinacion === "izquierda" ? -10 : 10;
  return (
    <svg
      className="ap-svg"
      viewBox="0 0 360 170"
      role="img"
      aria-label={`Balanza ${inclinacion === "equilibrio" ? "en equilibrio" : `inclinada a la ${inclinacion}`}`}
    >
      <polygon points="156,154 204,154 180,118" fill="#26348b" />
      <rect x={120} y={154} width={120} height={8} rx={4} fill="#0c2237" />
      <g className="ap-viga" style={{ transform: `rotate(${angulo}deg)`, transformOrigin: "180px 118px" }}>
        <line x1={68} y1={118} x2={292} y2={118} stroke="#0c2237" strokeWidth={5} strokeLinecap="round" />
        {/* Platillo izquierdo */}
        <line x1={80} y1={118} x2={80} y2={98} stroke="#0c2237" strokeWidth={3} />
        <rect x={22} y={92} width={116} height={10} rx={5} fill="#44b9b7" stroke="#0c2237" strokeWidth={2} />
        {Array.from({ length: izqCajas }, (_, i) => (
          <g key={`c-${i}`} transform={`translate(${26 + i * 32}, 58)`}>
            <rect width={28} height={30} rx={6} fill="#26348b" stroke="#0c2237" strokeWidth={2} />
            <text x={14} y={20} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fff">x</text>
          </g>
        ))}
        {izqPesas > 0 && (
          <g transform={`translate(${26 + izqCajas * 32}, 62)`}>
            <rect width={40} height={26} rx={8} fill="#e8722c" stroke="#0c2237" strokeWidth={2} />
            <text x={20} y={18} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">+{izqPesas}</text>
          </g>
        )}
        {izqPesas < 0 && (
          <g transform={`translate(${26 + izqCajas * 32}, 62)`}>
            <rect width={40} height={26} rx={8} fill="#e7396d" stroke="#0c2237" strokeWidth={2} />
            <text x={20} y={18} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">{izqPesas}</text>
          </g>
        )}

        {/* Platillo derecho */}
        <line x1={280} y1={118} x2={280} y2={98} stroke="#0c2237" strokeWidth={3} />
        <rect x={222} y={92} width={116} height={10} rx={5} fill="#44b9b7" stroke="#0c2237" strokeWidth={2} />
        <rect x={252} y={56} width={56} height={32} rx={10} fill="#e8722c" stroke="#0c2237" strokeWidth={2} />
        <text x={280} y={77} textAnchor="middle" fontSize={16} fontWeight={800} fill="#fff">{derPesas}</text>
      </g>
      <text x={180} y={24} textAnchor="middle" fontSize={15} fontWeight={800} fill={inclinacion === "equilibrio" ? "#3d5c00" : "#9c1c45"}>
        {inclinacion === "equilibrio" ? "= En equilibrio" : "≠ Desequilibrada"}
      </text>
    </svg>
  );
}

export function LeccionEcuaciones() {
  const leccion = LECCIONES_GRATIS[2];
  const siguienteLeccion = LECCIONES_GRATIS[0];
  const [paso, setPaso] = useState(0);
  const [izqP, setIzqP] = useState(3);
  const [derP, setDerP] = useState(11);
  const [porCaja, setPorCaja] = useState(2);
  const [parte, setParte] = useState(0);
  const [ex, setEx] = useState(0);
  const [estrellas, setEstrellas] = useState(0);
  const [intentos, setIntentos] = useState(0);
  const [resp, setResp] = useState("");
  const [fb, setFb] = useState<ResultadoEcuacion | null>(null);

  const ej = EJERCICIOS_ECUACIONES[ex];
  const resuelto = !!fb?.resuelto;
  const inc1 = estadoBalanza(2, izqP, derP, 4);
  const quitaListo = inc1 === "equilibrio" && izqP === 0 && derP === 8;
  const inc2 = estadoBalanza(2, 0, 8, porCaja);
  const reparteListo = inc2 === "equilibrio";

  const reiniciar = () => {
    setPaso(0);
    setIzqP(3);
    setDerP(11);
    setPorCaja(2);
    setParte(0);
    setEx(0);
    setEstrellas(0);
    setIntentos(0);
    setResp("");
    setFb(null);
  };

  function revisar(e: FormEvent) {
    e.preventDefault();
    if (resuelto) return;
    const texto = resp.trim();
    const valor = texto === "" || texto === "-" ? Number.NaN : Number(texto);
    const r = evaluarEcuacion(ej, valor, intentos);
    setFb(r);
    if (!r.valido) return;
    if (r.acierto) setEstrellas((s) => s + 1);
    else setIntentos((n) => n + 1);
  }

  function siguiente() {
    if (paso === 3 && parte < 2) {
      setParte((p) => p + 1);
      return;
    }
    if (paso === 4 && ex < EJERCICIOS_ECUACIONES.length - 1) {
      setEx((i) => i + 1);
      setIntentos(0);
      setResp("");
      setFb(null);
      return;
    }
    if (paso >= 5) {
      reiniciar();
      return;
    }
    setPaso((p) => p + 1);
  }

  function atras() {
    if (paso === 3 && parte > 0) {
      setParte((p) => p - 1);
      return;
    }
    if (paso <= 4 && paso > 0) {
      if (paso === 4) {
        setIntentos(0);
        setResp("");
        setFb(null);
      }
      setPaso((p) => (p >= 4 ? 3 : p - 1));
    } else if (paso === 5) {
      setPaso(4);
    }
  }

  const guia =
    paso === 0 ? (
      <>Dos cajas iguales <b>x</b> más <b>3</b> pesas equilibran a <b>11</b>. ¿Cuánto pesa cada caja? Descubrámoslo sin adivinar.</>
    ) : paso === 1 ? (
      quitaListo ? (
        <>¡Equilibrio perfecto! Quitaste 3 de cada lado y ahora <b>2 cajas pesan 8</b>.</>
      ) : inc1 !== "equilibrio" ? (
        <>Se inclinó la balanza porque quitaste distinto. Quita lo mismo del otro lado o toca <b>Reiniciar</b>.</>
      ) : (
        <>Deja las cajas solas a la izquierda quitando 3 pesas <b>de ambos lados</b> al mismo tiempo.</>
      )
    ) : paso === 2 ? (
      reparteListo ? (
        <>¡Exacto! Si <b>2 cajas</b> iguales pesan <b>8</b>, cada caja vale <b>4</b>.</>
      ) : (
        <>Ahora 2 cajas iguales equilibran a 8. Prueba cuántos pesos caben en cada caja hasta equilibrar.</>
      )
    ) : paso === 3 ? (
      parte === 0 ? (
        <>Primero separamos las cajas: si sumaba 3, quitamos 3 <b>en ambos platillos</b>.</>
      ) : parte === 1 ? (
        <>Después repartimos por igual: 8 entre 2 cajas da <b>4</b> por caja.</>
      ) : (
        <>Siempre comprobamos reemplazando: <b>2 × 4 + 3 = 11</b>. ¡Cumple!</>
      )
    ) : paso === 4 ? (
      <>Tu turno ({ex + 1} de {EJERCICIOS_ECUACIONES.length}). Encuentra cuánto vale <b>x</b>.</>
    ) : (
      <>¡Excelente! Ya sabes resolver ecuaciones cuidando el equilibrio.</>
    );

  const puedeAvanzar =
    paso === 0 ||
    (paso === 1 && quitaListo) ||
    (paso === 2 && reparteListo) ||
    paso === 3 ||
    (paso === 4 && resuelto) ||
    paso >= 5;

  const textoSiguiente =
    paso === 0
      ? "¡A equilibrar!"
      : paso === 3
        ? parte < 2
          ? "Siguiente paso"
          : "Ahora yo solo"
        : paso === 4
          ? ex < EJERCICIOS_ECUACIONES.length - 1
            ? "Otro reto"
            : "Ver mi logro"
          : paso >= 5
            ? "Empezar de nuevo"
            : "Siguiente";

  return (
    <MarcoLeccion
      leccion={leccion}
      paso={paso}
      claveScroll={`${paso}-${parte}-${ex}`}
      estrellas={estrellas}
      expresionGuia={paso >= 5 || fb?.acierto ? "feliz" : (paso === 1 && inc1 !== "equilibrio") || (fb && !fb.acierto) ? "pensando" : "saludo"}
      guia={guia}
      puedeAvanzar={puedeAvanzar}
      textoSiguiente={textoSiguiente}
      onAtras={atras}
      onSiguiente={siguiente}
      siguienteLeccion={siguienteLeccion}
    >
      {paso === 0 && (
        <>
          <BalanzaSvg izqCajas={2} izqPesas={3} derPesas={11} inclinacion="equilibrio" />
          <p className="ap-mate">2x + 3 = 11</p>
        </>
      )}

      {paso === 1 && (
        <>
          <BalanzaSvg izqCajas={2} izqPesas={izqP} derPesas={derP} inclinacion={inc1} />
          <p className="ap-mate">2x{izqP > 0 ? ` + ${izqP}` : ""} = {derP}</p>
          <div className="ap-fila-controles">
            <button type="button" className="ap-btn claro" onClick={() => setIzqP((n) => Math.max(0, n - 1))} disabled={izqP === 0}>
              Quitar 1 izquierda
            </button>
            <button type="button" className="ap-btn claro" onClick={() => setDerP((n) => Math.max(0, n - 1))} disabled={derP === 0}>
              Quitar 1 derecha
            </button>
            <button
              type="button"
              className="ap-btn naranja"
              onClick={() => {
                if (izqP > 0 && derP > 0) {
                  setIzqP((n) => n - 1);
                  setDerP((n) => n - 1);
                }
              }}
              disabled={izqP === 0 || derP === 0}
            >
              Quitar 1 de ambos lados
            </button>
            <button type="button" className="ap-btn suave" onClick={() => { setIzqP(3); setDerP(11); }}>
              Reiniciar
            </button>
          </div>
        </>
      )}

      {paso === 2 && (
        <>
          <BalanzaSvg izqCajas={2} izqPesas={0} derPesas={8} inclinacion={inc2} />
          <p className="ap-mate">2 cajas = 8 · si x = {porCaja}, pesan {2 * porCaja}</p>
          <div className="ap-fila-controles">
            <button type="button" className="ap-btn claro" onClick={() => setPorCaja((n) => Math.max(1, n - 1))} aria-label="Menos por caja">−</button>
            <span className="ap-cuenta">{porCaja}</span>
            <button type="button" className="ap-btn claro" onClick={() => setPorCaja((n) => Math.min(8, n + 1))} aria-label="Más por caja">+</button>
          </div>
        </>
      )}

      {paso === 3 && (
        <>
          {parte === 0 && (
            <>
              <BalanzaSvg izqCajas={2} izqPesas={0} derPesas={8} inclinacion="equilibrio" />
              <p className="ap-mate">2x + 3 − 3 = 11 − 3 → 2x = 8</p>
            </>
          )}
          {parte === 1 && (
            <>
              <BalanzaSvg izqCajas={1} izqPesas={0} derPesas={4} inclinacion="equilibrio" />
              <p className="ap-mate">8 ÷ 2 = 4 → x = 4</p>
            </>
          )}
          {parte === 2 && (
            <>
              <BalanzaSvg izqCajas={2} izqPesas={3} derPesas={11} inclinacion="equilibrio" />
              <p className="ap-mate">2(4) + 3 = 8 + 3 = 11 ✓</p>
            </>
          )}
          <p className="ap-centro">Paso {parte + 1} de 3</p>
        </>
      )}

      {paso === 4 && (
        <>
          <BalanzaSvg
            izqCajas={ej.a}
            izqPesas={fb?.mostrarPaso ? 0 : ej.b}
            derPesas={fb?.mostrarPaso ? ej.c - ej.b : ej.c}
            inclinacion="equilibrio"
          />
          <p className="ap-mate">{ej.texto}</p>
          <form className="ap-form-num" onSubmit={revisar} autoComplete="off">
            <span><strong>x =</strong></span>
            <input
              className="ap-input"
              inputMode="numeric"
              value={resp}
              onChange={(e) => setResp(e.target.value)}
              aria-label="Valor de x"
              disabled={resuelto}
            />
            <button type="submit" className="ap-btn" disabled={resuelto}>Revisar</button>
          </form>
          {fb && <div className={`ap-feedback ${fb.acierto ? "bien" : "mal"}`} role="status">{fb.mensaje}</div>}
        </>
      )}
    </MarcoLeccion>
  );
}

export function LeccionGratis({ slug }: { slug: SlugLeccion }) {
  if (slug === "sumar-fracciones") return <LeccionFracciones />;
  if (slug === "enteros-recta") return <LeccionEnteros />;
  return <LeccionEcuaciones />;
}
