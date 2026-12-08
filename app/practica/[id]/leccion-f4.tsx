"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { partirExpresion } from "../../../lib/mate.ts";
import type { PreguntaTarea, ResultadoRespuesta } from "../../../lib/practica.ts";
import type { Etapa } from "../../../lib/reglas.ts";
import { enviarRespuestaPractica } from "../../acciones.ts";
import { BotonSonido, sonar, Sonoro } from "../../componentes/sonidos.tsx";
import { ExploradorSvg } from "../../componentes/explorador.tsx";
import { animo, BotonesFinal, Logro, Transicion, type Salto } from "../../componentes/fiesta.tsx";
import { Expresion, FraccionVertical } from "../../componentes/mate.tsx";
import { PanelPista, TarjetaCorreccion } from "./escalera.tsx";
import { volverA } from "../../../lib/grafo.ts";

const ESTACIONES = ["El reto", "Corta", "Junta", "Entiende", "Practica"] as const;
const FUENTE_JUNTAR = ["a", "a", "a", "c", "c"] as const;
// Lo que se celebra al pasar de una estación a la siguiente
const SALTOS = [
  ["¡A cortar!", "Vamos a buscar pedazos iguales"],
  ["¡Lo encontraste!", "Ahora a juntar los pedazos"],
  ["¡Eso es!", "Veamos por qué funciona"],
  ["¡Tu turno!", "Ya puedes hacerlo por tu cuenta"],
] as const;

function BarraHtml({
  total,
  pintadas,
  cls,
}: {
  total: number;
  pintadas: number;
  cls: "a" | "c";
}) {
  return (
    <div className="leccion-barra">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={`leccion-pieza ${i < pintadas ? cls : ""}`} />
      ))}
    </div>
  );
}

function BarraSinCalce({
  denominador,
  cortes,
  cls,
}: {
  denominador: number;
  cortes: number;
  cls: "a" | "c";
}) {
  return (
    <div className="leccion-barra">
      <div className={`leccion-relleno ${cls}`} style={{ width: `${100 / denominador}%` }} />
      {Array.from({ length: cortes - 1 }, (_, i) => (
        <div key={i} className="leccion-corte" style={{ left: `${((i + 1) * 100) / cortes}%` }} />
      ))}
    </div>
  );
}

export function LeccionF4({
  tareaId,
  inicial,
  nombreEstudiante,
  estrellasIniciales = 0,
  rachaInicial = 0,
  meta,
  mayor = false,
  etapa = "primaria",
}: {
  tareaId: string;
  inicial: PreguntaTarea;
  nombreEstudiante: string;
  estrellasIniciales?: number;
  rachaInicial?: number;
  meta?: string;
  mayor?: boolean;
  etapa?: Etapa;
}) {
  const [enBienvenida, setEnBienvenida] = useState(!inicial.terminada && inicial.orden === 1);
  const [frasesVisibles, setFrasesVisibles] = useState(1);
  const [pregunta, setPregunta] = useState<PreguntaTarea>(inicial);
  const [pista, setPista] = useState<ResultadoRespuesta | null>(null);
  const [correccion, setCorreccion] = useState<ResultadoRespuesta | null>(null);
  const [step, setStep] = useState<number>(() => (inicial.terminada || inicial.orden > 1 ? 4 : 0));
  const [cuts, setCuts] = useState(2);
  const [placed, setPlaced] = useState<number[]>([]);
  const [part, setPart] = useState(0);
  const [num, setNum] = useState("");
  const [den, setDen] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [estrellasTotales, setEstrellasTotales] = useState(estrellasIniciales);
  const [racha, setRacha] = useState(rachaInicial);
  const [salto, setSalto] = useState<Salto | null>(null);

  const cuerpoRef = useRef<HTMLElement>(null);
  const guideRef = useRef<HTMLParagraphElement>(null);
  const numRef = useRef<HTMLInputElement>(null);
  const siguienteRef = useRef<HTMLButtonElement>(null);

  const frasesBienvenida = [
    `¡Hola, ${nombreEstudiante}! ¡Qué bueno verte!`,
    "Hoy vamos a aprender a sumar fracciones con pedazos de distinto tamaño.",
    "Primero lo descubrimos jugando con barras, y luego practicas a tu ritmo.",
  ];

  useEffect(() => {
    if (!enBienvenida) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrasesVisibles(frasesBienvenida.length);
      return;
    }
    const t1 = setTimeout(() => setFrasesVisibles(2), 450);
    const t2 = setTimeout(() => setFrasesVisibles(3), 950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [enBienvenida, frasesBienvenida.length]);

  useEffect(() => {
    cuerpoRef.current?.scrollTo({ top: 0, behavior: "instant" });
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }, [enBienvenida, step, part, pregunta, correccion, pista]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [enBienvenida, step, part, correccion, pregunta]);

  useEffect(() => {
    if (salto) return;
    if (correccion) {
      siguienteRef.current?.focus();
    } else if (!enBienvenida && step === 4 && !pregunta.terminada) {
      // sin desplazar: cada paso (y la pista) se empieza a leer desde arriba
      numRef.current?.focus({ preventScroll: true });
    }
  }, [salto, enBienvenida, correccion, step, pregunta, pista]);

  function escucharTexto(textoPlano: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(textoPlano);
    u.lang = "es-CO";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  function escucharGuia() {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !guideRef.current) return;
    const clon = guideRef.current.cloneNode(true) as HTMLElement;
    clon.querySelectorAll<HTMLElement>("[data-voz]").forEach((el) => {
      el.textContent = ` ${el.dataset.voz ?? ""} `;
    });
    escucharTexto(clon.textContent ?? "");
  }

  const calzaDos = cuts % 2 === 0;
  const calzaTres = cuts % 3 === 0;
  const ambosCalzan = calzaDos && calzaTres;
  const juntarListo = placed.length === 5;
  const totalPregunta = pregunta.total;

  const progresoPct = enBienvenida
    ? 5
    : pregunta.terminada && !correccion
      ? 100
      : step === 0
        ? 15
        : step === 1
          ? 28
          : step === 2
            ? 42
            : step === 3
              ? part === 0
                ? 54
                : part === 1
                  ? 64
                  : 72
              : 76 +
                Math.round(
                  (((pregunta.terminada ? pregunta.total : pregunta.orden - 1) + (correccion ? 0.5 : 0)) /
                    Math.max(1, totalPregunta)) *
                    20,
                );

  function renderGuia() {
    if (step === 0) {
      return (
        <>
          Sofi se comió <b>la mitad</b> de una barra de chocolate. Tomás se comió <b>un tercio</b> de otra igual.
          ¿Cuánto chocolate se comieron entre los dos? Todavía no respondas: primero lo vamos a descubrir.
        </>
      );
    }
    if (step === 1) {
      if (!ambosCalzan) {
        return (
          <>
            Corta las dos barras en la <b>misma cantidad</b> de pedazos. Prueba con − y + hasta que en las dos lo
            pintado calce justo.
          </>
        );
      }
      if (cuts === 6) {
        return (
          <>
            ¡Lo encontraste! Con <b>6 pedazos</b> las dos barras calzan. Ahora todos los pedazos miden lo mismo.
          </>
        );
      }
      return (
        <>
          Con {cuts} también calza. ¿Puedes encontrar un número <b>más pequeño</b> que sirva?
        </>
      );
    }
    if (step === 2) {
      return juntarListo ? (
        <>
          ¡Eso es! Juntos se comieron <FraccionVertical num={5} den={6} />: cinco pedazos de los seis.
        </>
      ) : (
        <>Toca cada pedazo que se comieron para pasarlo a la barra de abajo. Cuéntalos mientras los pones.</>
      );
    }
    if (step === 3) {
      if (part === 0) return <>Esto es lo que teníamos: dos pedazos de <b>distinto tamaño</b>.</>;
      if (part === 1) {
        return <>Cortamos todo en <b>sextos</b>. Mira: no comieron ni más ni menos, solo son pedazos más pequeños.</>;
      }
      return (
        <>
          Ahora sí contamos: <b>3 pedazos y 2 pedazos son 5</b>. El número de abajo no se suma, porque solo dice de qué
          tamaño es cada pedazo.
        </>
      );
    }
    if (pista) return <>Revisa la pista y vuelve a intentarlo.</>;
    if (!pregunta.terminada && pregunta.esRefuerzo) {
      return <>Ahora haz este ejercicio parecido sin dibujo ni ayuda.</>;
    }
    return (
      <>
        Tu turno ({!pregunta.terminada ? `${pregunta.orden} de ${pregunta.total}` : ""}). Escribe cuánto da. Si te
        equivocas no pasa nada: te muestro en qué fijarte.
      </>
    );
  }

  async function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando || pregunta.terminada) return;
    const nTrim = num.trim();
    const dTrim = den.trim();
    if (!nTrim || !dTrim) {
      setAviso("Escribe un número arriba y otro abajo.");
      if (!nTrim) numRef.current?.focus();
      return;
    }
    const nVal = Number(nTrim);
    const dVal = Number(dTrim);
    if (!Number.isInteger(nVal) || !Number.isInteger(dVal) || dVal === 0) {
      setAviso("Usa números enteros arriba y abajo (el de abajo no puede ser 0).");
      return;
    }
    setEnviando(true);
    setAviso("");
    const res = await enviarRespuestaPractica(tareaId, pregunta.orden, `${nVal}/${dVal}`).catch(() => null);
    setEnviando(false);
    if (!res) {
      setAviso("No hay conexión. Intenta de nuevo.");
      return;
    }
    if (res.error) {
      setAviso(res.error);
      numRef.current?.focus();
      return;
    }
    if (res.resultado) {
      setEstrellasTotales(res.resultado.estrellasTotales);
      setRacha(res.resultado.racha);
      sonar(res.resultado.fase !== "pista" && res.resultado.correcta ? "acierto" : res.resultado.fase === "pista" ? "pista" : "error");
      if (res.resultado.fase === "pista") {
        setPista(res.resultado);
        setPregunta(res.resultado.siguiente);
        setNum("");
        setDen("");
      } else {
        setPista(null);
        setCorreccion(res.resultado);
      }
    }
  }

  const nextDisabled =
    !enBienvenida &&
    ((step === 1 && cuts !== 6) ||
      (step === 2 && !juntarListo) ||
      (step === 4 && !pregunta.terminada && !correccion));

  const nextLabel = enBienvenida
    ? "Empezar"
    : step === 0
      ? "¡A descubrirlo!"
      : step === 3
        ? part < 2
          ? "Siguiente paso"
          : "Ahora yo solo"
        : step === 4 && correccion
          ? correccion.fase === "solucion"
            ? "Probar uno parecido sin ayuda"
            : correccion.siguiente.terminada
              ? "Ver mi logro"
              : "Otro reto"
          : "Siguiente";

  function avanzar() {
    if (enBienvenida) {
      setEnBienvenida(false);
      return;
    }
    if (step === 3 && part < 2) {
      setPart((p) => p + 1);
      return;
    }
    if (step === 4 && correccion) {
      const sigue = correccion.siguiente;
      if (!sigue.terminada) {
        setSalto({
          titulo: correccion.fase === "solucion" ? "¡Ahora te toca!" : correccion.correcta ? animo(correccion.orden, mayor) : "¡Seguimos!",
          detalle: sigue.esRefuerzo ? "Uno parecido, sin ayuda" : `Reto ${sigue.orden} de ${sigue.total}`,
          antes: progresoPct,
          despues: 76 + Math.round(((sigue.orden - 1) / Math.max(1, sigue.total)) * 20),
        });
      }
      setPregunta(correccion.siguiente);
      setCorreccion(null);
      setNum("");
      setDen("");
      setAviso("");
      return;
    }
    if (step < 4) {
      const [titulo, detalle] = SALTOS[step];
      setSalto({ titulo, detalle, antes: progresoPct, despues: [28, 42, 54, 76][step] });
      setStep((s) => s + 1);
    }
  }

  function retroceder() {
    if (step === 3 && part > 0) {
      setPart((p) => p - 1);
      return;
    }
    if (step === 4) {
      setPista(null);
      setCorreccion(null);
      setStep(3);
      setPart(2);
      return;
    }
    if (step > 0) setStep((s) => s - 1);
  }

  const clavePaso = enBienvenida
    ? "bienvenida"
    : correccion
      ? `corr-${correccion.orden}-${correccion.fase}`
      : pregunta.terminada
        ? "logro"
        : step === 3
          ? `s3-${part}`
          : step === 4
            ? `s4-${pregunta.orden}-${pregunta.esRefuerzo ? "r" : "n"}`
            : `s-${step}`;

  return (
    <Sonoro etapa={etapa} className="juego-shell">
      {salto && <Transicion salto={salto} alTerminar={() => setSalto(null)} />}
      <header className="juego-hud">
        <Link className="juego-salir" href="/inicio" aria-label="Volver al inicio">←</Link>
        <div
          className="juego-progreso"
          role="progressbar"
          aria-label="Avance de la lección"
          aria-valuenow={progresoPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${progresoPct}%` }} />
        </div>
        <div className="juego-marcas">
          <BotonSonido />
          <span className="juego-dato" aria-label={`Estrellas totales: ${estrellasTotales}`}>★ {estrellasTotales}</span>
          <span className="juego-dato" aria-label={`Racha de días: ${racha}`}>☀ {racha}d</span>
        </div>
      </header>

      <main ref={cuerpoRef} className="juego-cuerpo">
        <div key={clavePaso} className={`juego-paso ${!enBienvenida && step === 4 ? "practicando" : ""}`}>
          {!enBienvenida && !(step === 4 && (correccion || pregunta.terminada)) && (
            <>
              <nav className="leccion-pasos" aria-label="Estaciones de la lección">
                {ESTACIONES.map((nombre, i) => {
                  const estado = i < step ? "hecho" : i === step ? "ahora" : "";
                  return (
                    <div key={nombre} className={`leccion-paso ${estado}`}>
                      {nombre}
                    </div>
                  );
                })}
              </nav>

              <div className="leccion-guia">
                <div className="leccion-cara" aria-hidden="true">🧭</div>
                <p ref={guideRef} aria-live="polite">
                  {renderGuia()}
                </p>
                <button
                  type="button"
                  className="leccion-voz"
                  onClick={escucharGuia}
                  title="Escuchar la explicación"
                  aria-label="Escuchar la explicación"
                >
                  🔊
                </button>
              </div>
            </>
          )}

          {enBienvenida && (
            <section className="tarjeta centro bienvenida">
              <ExploradorSvg expresion="saludo" tamano={112} />
              <div className="bienvenida-frases" aria-live="polite">
                {frasesBienvenida.slice(0, frasesVisibles).map((f, i) => (
                  <p key={i} className={i === 0 ? "bienvenida-saludo frase-entra" : "frase-entra"}>
                    {f}
                  </p>
                ))}
              </div>
              <button
                type="button"
                className="leccion-voz"
                onClick={() => escucharTexto(frasesBienvenida.join(" "))}
                title="Escuchar bienvenida"
                aria-label="Escuchar bienvenida"
              >
                🔊
              </button>
            </section>
          )}

          {!enBienvenida && (
            <section className="tarjeta leccion-escenario">
              {step === 0 && (
                <>
                  <div className="leccion-fila">
                    <div className="leccion-etiqueta"><span>Sofi</span><FraccionVertical num={1} den={2} /></div>
                    <BarraHtml total={2} pintadas={1} cls="a" />
                  </div>
                  <div className="leccion-fila">
                    <div className="leccion-etiqueta"><span>Tomás</span><FraccionVertical num={1} den={3} /></div>
                    <BarraHtml total={3} pintadas={1} cls="c" />
                  </div>
                  <p className="leccion-centro">
                    Los pedazos <b>no son del mismo tamaño</b>. Por eso no se pueden contar juntos… todavía.
                  </p>
                </>
              )}

              {step === 1 && (
                <>
                  <div className="leccion-fila">
                    <div className="leccion-etiqueta">
                      <span>Sofi <FraccionVertical num={1} den={2} /></span>
                      <span className={calzaDos ? "leccion-ok" : "leccion-no"}>
                        {calzaDos ? (
                          <>✓ calza justo: <FraccionVertical num={cuts / 2} den={cuts} /></>
                        ) : (
                          "✗ un pedazo queda partido"
                        )}
                      </span>
                    </div>
                    {calzaDos ? (
                      <BarraHtml total={cuts} pintadas={cuts / 2} cls="a" />
                    ) : (
                      <BarraSinCalce denominador={2} cortes={cuts} cls="a" />
                    )}
                  </div>

                  <div className="leccion-fila">
                    <div className="leccion-etiqueta">
                      <span>Tomás <FraccionVertical num={1} den={3} /></span>
                      <span className={calzaTres ? "leccion-ok" : "leccion-no"}>
                        {calzaTres ? (
                          <>✓ calza justo: <FraccionVertical num={cuts / 3} den={cuts} /></>
                        ) : (
                          "✗ un pedazo queda partido"
                        )}
                      </span>
                    </div>
                    {calzaTres ? (
                      <BarraHtml total={cuts} pintadas={cuts / 3} cls="c" />
                    ) : (
                      <BarraSinCalce denominador={3} cortes={cuts} cls="c" />
                    )}
                  </div>

                  <div className="acciones">
                    <button
                      type="button"
                      className="btn claro"
                      aria-label="Menos pedazos"
                      disabled={cuts <= 2}
                      onClick={() => {
                        sonar(Math.max(2, cuts - 1) === 6 ? "acierto" : "pieza");
                        setCuts((c) => Math.max(2, c - 1));
                      }}
                    >
                      −
                    </button>
                    <span className="leccion-cuenta">{cuts}</span>
                    <button
                      type="button"
                      className="btn claro"
                      aria-label="Más pedazos"
                      disabled={cuts >= 12}
                      onClick={() => {
                        sonar(Math.min(12, cuts + 1) === 6 ? "acierto" : "pieza");
                        setCuts((c) => Math.min(12, c + 1));
                      }}
                    >
                      +
                    </button>
                  </div>
                  <p className="leccion-centro nota">pedazos en cada barra</p>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="leccion-bandeja">
                    {FUENTE_JUNTAR.map((cls, i) =>
                      placed.includes(i) ? null : (
                        <button
                          key={i}
                          type="button"
                          className={`leccion-ficha ${cls}`}
                          aria-label={`Pasar un sexto (${placed.length + 1} de 5)`}
                          onClick={() => {
                            sonar("pieza");
                            setPlaced((p) => [...p, i]);
                          }}
                        >
                          1/6
                        </button>
                      ),
                    )}
                  </div>
                  <div className="leccion-fila">
                    <div className="leccion-etiqueta">
                      <span>Entre los dos</span>
                      <FraccionVertical num={placed.length} den={6} />
                    </div>
                    <div className="leccion-barra">
                      {Array.from({ length: 6 }, (_, i) => (
                        <div
                          key={i}
                          className={`leccion-pieza ${i < placed.length ? FUENTE_JUNTAR[placed[i]] : ""}`}
                        />
                      ))}
                    </div>
                  </div>
                  {placed.length > 0 && !juntarListo && (
                    <div className="acciones">
                      <button type="button" className="enlace" onClick={() => setPlaced([])}>
                        Empezar esta estación de nuevo
                      </button>
                    </div>
                  )}
                </>
              )}

              {step === 3 && (
                <>
                  {part === 0 && (
                    <>
                      <div className="leccion-fila">
                        <div className="leccion-etiqueta"><span>Sofi</span><FraccionVertical num={1} den={2} /></div>
                        <BarraHtml total={2} pintadas={1} cls="a" />
                      </div>
                      <div className="leccion-fila">
                        <div className="leccion-etiqueta"><span>Tomás</span><FraccionVertical num={1} den={3} /></div>
                        <BarraHtml total={3} pintadas={1} cls="c" />
                      </div>
                      <p className="ejercicio leccion-centro">
                        <Expresion texto="1/2 + 1/3" />
                      </p>
                    </>
                  )}
                  {part === 1 && (
                    <>
                      <div className="leccion-fila">
                        <div className="leccion-etiqueta">
                          <span>Sofi</span>
                          <span><FraccionVertical num={1} den={2} /> = <FraccionVertical num={3} den={6} /></span>
                        </div>
                        <BarraHtml total={6} pintadas={3} cls="a" />
                      </div>
                      <div className="leccion-fila">
                        <div className="leccion-etiqueta">
                          <span>Tomás</span>
                          <span><FraccionVertical num={1} den={3} /> = <FraccionVertical num={2} den={6} /></span>
                        </div>
                        <BarraHtml total={6} pintadas={2} cls="c" />
                      </div>
                      <p className="ejercicio leccion-centro">
                        <Expresion texto="3/6 + 2/6" />
                      </p>
                    </>
                  )}
                  {part === 2 && (
                    <>
                      <div className="leccion-fila">
                        <div className="leccion-etiqueta"><span>Entre los dos</span><FraccionVertical num={5} den={6} /></div>
                        <div className="leccion-barra">
                          {(["a", "a", "a", "c", "c", ""] as const).map((cls, i) => (
                            <div key={i} className={`leccion-pieza ${cls}`} />
                          ))}
                        </div>
                      </div>
                      <p className="ejercicio leccion-centro">
                        <Expresion texto="3/6 + 2/6 = 5/6" />
                      </p>
                    </>
                  )}
                  <p className="leccion-centro nota">Paso {part + 1} de 3</p>
                </>
              )}

              {step === 4 && correccion && (
                <TarjetaCorreccion correccion={correccion} sinBoton celebrar />
              )}

              {step === 4 && !correccion && pregunta.terminada && (
                <Logro aciertos={pregunta.aciertos} total={pregunta.total} racha={racha} mayor={mayor}>
                  <p>
                    <b>¿Para qué te sirve?</b>
                    <br />
                    Para repartir una pizza, medir ingredientes de una receta o sumar tiempos: media hora más un cuarto
                    de hora son tres cuartos de hora.
                  </p>
                </Logro>
              )}

              {step === 4 && !correccion && !pregunta.terminada && (() => {
                const fracciones = partirExpresion(pregunta.texto).filter(
                  (t): t is Extract<typeof t, { tipo: "fraccion" }> => t.tipo === "fraccion",
                );
                const f1 = fracciones[0], f2 = fracciones[1];
                const d1 = f1 ? Number(f1.den) : 0, n1 = f1 ? Number(f1.num) : 0;
                const d2 = f2 ? Number(f2.den) : 0, n2 = f2 ? Number(f2.num) : 0;
                const mostrarBarras = !pregunta.esRefuerzo && !pista && d1 > 0 && d2 > 0;
                return (
                  <>
                    {mostrarBarras && (
                      <div>
                        <div className="leccion-fila">
                          <div className="leccion-etiqueta"><FraccionVertical num={f1.num} den={f1.den} /></div>
                          <BarraHtml total={d1} pintadas={n1} cls="a" />
                        </div>
                        <div className="leccion-fila">
                          <div className="leccion-etiqueta"><FraccionVertical num={f2.num} den={f2.den} /></div>
                          <BarraHtml total={d2} pintadas={n2} cls="c" />
                        </div>
                      </div>
                    )}
                    <div className="centro">
                      <p className="nota">{pregunta.nombre} · {pregunta.orden} de {pregunta.total}</p>
                      {pregunta.esRefuerzo && <p className="insignia docente">Uno parecido, ahora sin ayuda</p>}
                      <PanelPista pista={pista} />
                      <form id="form-f4" onSubmit={manejarSubmit}>
                        <div className="leccion-respuesta">
                          <span className="ejercicio"><Expresion texto={`${pregunta.texto} =`} /></span>
                          <div className="leccion-caja">
                            <input
                              ref={numRef}
                              inputMode="numeric"
                              aria-label="Número de arriba"
                              value={num}
                              onChange={(e) => setNum(e.target.value)}
                              disabled={enviando}
                            />
                            <hr />
                            <input
                              inputMode="numeric"
                              aria-label="Número de abajo"
                              value={den}
                              onChange={(e) => setDen(e.target.value)}
                              disabled={enviando}
                            />
                          </div>
                        </div>
                        <p className="aviso" role="alert">{aviso}</p>
                      </form>
                    </div>
                  </>
                );
              })()}
            </section>
          )}
        </div>
      </main>

      <footer className="juego-pie">
        <div className="juego-pie-in">
          {!enBienvenida && step > 0 && !correccion && !pregunta.terminada && (
            <button type="button" className="btn claro" onClick={retroceder}>
              Atrás
            </button>
          )}
          {/* Las claves evitan que React convierta "Siguiente" en "Revisar" en pleno toque y envíe la respuesta vacía */}
          {!enBienvenida && step === 4 && !correccion && pregunta.terminada ? (
            <BotonesFinal tareaId={tareaId} ruta={volverA("F4", pregunta.aciertos, pregunta.total, meta)} />
          ) : !enBienvenida && step === 4 && !correccion && !pregunta.terminada ? (
            <button key="revisar" className="btn naranja juego-cta" type="submit" form="form-f4" disabled={enviando}>
              {enviando ? "Revisando…" : "Revisar"}
            </button>
          ) : (
            <button
              key="avanzar"
              ref={correccion ? siguienteRef : undefined}
              type="button"
              className="btn naranja juego-cta"
              disabled={nextDisabled}
              onClick={avanzar}
            >
              {nextLabel}
            </button>
          )}
        </div>
      </footer>
    </Sonoro>
  );
}
