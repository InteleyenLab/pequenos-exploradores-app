"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MuestraLeccion, ResultadoMuestra } from "../../../lib/muestra.ts";
import type { ResultadoRespuesta } from "../../../lib/practica.ts";
import type { Color, Etapa } from "../../../lib/reglas.ts";
import { comprobarMuestra } from "../../acciones.ts";
import { ExploradorSvg } from "../../componentes/explorador.tsx";
import { animo, Confeti, Logro, Transicion, type Salto } from "../../componentes/fiesta.tsx";
import { Expresion } from "../../componentes/mate.tsx";
import { Respuesta } from "../../componentes/respuesta.tsx";
import { BotonSonido, sonar, Sonoro } from "../../componentes/sonidos.tsx";
import { Descubre, Parejas } from "../../practica/[id]/calentamiento.tsx";
import { PanelPista, TarjetaCorreccion } from "../../practica/[id]/escalera.tsx";
import { LeccionAnimada } from "../../practica/[id]/leccion-animada.tsx";

type Estacion = "descubre" | "parejas" | "retos" | "logro";

function IconoBocina() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.8 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

function adaptarResultado(
  muestra: MuestraLeccion,
  orden: number,
  r: ResultadoMuestra,
  aciertos: number,
  estrellas: number,
  racha: number,
): ResultadoRespuesta {
  return {
    fase: r.fase,
    orden,
    total: muestra.retos.length,
    texto: muestra.retos[orden - 1]?.texto ?? "",
    dada: r.dada,
    esperada: r.esperada,
    correcta: r.correcta,
    causa: r.causa,
    pista: r.pista,
    pasos: r.pasos,
    explicacion: r.explicacion,
    apoyo: r.apoyo,
    terminada: orden >= muestra.retos.length,
    aciertos,
    estrellasTotales: estrellas,
    racha,
    siguiente: {
      terminada: true,
      tareaId: "muestra",
      skill: muestra.skill,
      nombre: muestra.nombre,
      total: muestra.retos.length,
      aciertos,
    },
  };
}

export function VisitaLeccion({
  muestra,
  nombreEstudiante,
  volverHref,
  volverTexto = "←",
  estrellas,
  racha,
  etapa,
  color,
  mayor,
  siguienteSkill = null,
}: {
  muestra: MuestraLeccion;
  nombreEstudiante: string;
  volverHref: string;
  volverTexto?: string;
  estrellas: number;
  racha: number;
  etapa: Etapa;
  color: Color | null;
  mayor: boolean;
  siguienteSkill?: string | null;
}) {
  const tieneAnimada = muestra.leccionAnimada !== null;
  const [enAnimada, setEnAnimada] = useState(tieneAnimada);
  const [estacion, setEstacion] = useState<Estacion>(tieneAnimada ? "retos" : "descubre");
  const [vistos, setVistos] = useState(0);
  const [unidas, setUnidas] = useState(false);
  const [indiceReto, setIndiceReto] = useState(0);
  const [fallosReto, setFallosReto] = useState(0);
  const [valor, setValor] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pista, setPista] = useState<ResultadoMuestra | null>(null);
  const [correccion, setCorreccion] = useState<ResultadoMuestra | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [salto, setSalto] = useState<Salto | null>(null);
  const cuerpoRef = useRef<HTMLDivElement>(null);
  const guiaRef = useRef<HTMLParagraphElement>(null);

  const totalRetos = muestra.retos.length;
  const retoActual = muestra.retos[indiceReto];
  const estrellasMostradas = estrellas + aciertos;
  const baseReto = tieneAnimada ? 62 : muestra.parejas.length > 0 ? 44 : 28;
  const avance =
    estacion === "descubre"
      ? 14
      : estacion === "parejas"
        ? 34
        : estacion === "logro"
          ? 100
          : Math.round(baseReto + ((indiceReto + (correccion ? 1 : 0)) / Math.max(1, totalRetos)) * (96 - baseReto));

  const clavePaso = `${estacion}-${indiceReto}-${fallosReto}-${correccion?.fase ?? "abierto"}`;

  useEffect(() => {
    cuerpoRef.current?.scrollTo({ top: 0 });
  }, [clavePaso, enAnimada]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function hablarGuia() {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !guiaRef.current) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(guiaRef.current.textContent ?? "");
    u.lang = "es-CO";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  function reiniciar() {
    sonar("salto");
    setEstacion(tieneAnimada ? "retos" : "descubre");
    setEnAnimada(tieneAnimada);
    setVistos(0);
    setUnidas(false);
    setIndiceReto(0);
    setFallosReto(0);
    setValor("");
    setAviso("");
    setPista(null);
    setCorreccion(null);
    setAciertos(0);
    setSalto(null);
  }

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!retoActual || enviando || !valor.trim()) return;
    setEnviando(true);
    setAviso("");
    const res = await comprobarMuestra(muestra.skill, retoActual.semilla, valor, fallosReto);
    setEnviando(false);
    if (res.error) {
      setAviso(res.error);
      return;
    }
    const r = res.resultado;
    if (!r) return;
    if (r.fase === "pista") {
      sonar("error");
      setFallosReto((f) => f + 1);
      setPista(r);
      setValor("");
      return;
    }
    if (r.correcta) {
      setAciertos((a) => a + 1);
      sonar("acierto");
    } else {
      sonar("error");
    }
    setPista(null);
    setCorreccion(r);
  }

  function avanzar() {
    if (estacion === "descubre") {
      sonar("salto");
      if (muestra.parejas.length >= 3) {
        setSalto({ titulo: "Ahora une parejas", detalle: muestra.nombre, antes: 14, despues: 34 });
        setEstacion("parejas");
      } else {
        setSalto({ titulo: mayor ? "Ahora los retos" : "¡Ahora te toca!", detalle: `${totalRetos} retos`, antes: 14, despues: baseReto });
        setEstacion("retos");
      }
      return;
    }
    if (estacion === "parejas") {
      setSalto({ titulo: mayor ? "Ahora los retos" : "¡Ahora te toca!", detalle: `${totalRetos} retos`, antes: 34, despues: baseReto });
      setEstacion("retos");
      return;
    }
    if (!correccion) return;
    if (indiceReto + 1 < totalRetos) {
      setSalto({
        titulo: mayor ? "Siguiente reto" : "¡Seguimos!",
        detalle: animo(indiceReto + 1, mayor),
        antes: avance,
        despues: Math.round(baseReto + ((indiceReto + 1) / totalRetos) * (96 - baseReto)),
      });
      setIndiceReto((i) => i + 1);
      setFallosReto(0);
      setCorreccion(null);
      setPista(null);
      setValor("");
      setAviso("");
      return;
    }
    sonar("logro");
    setCorreccion(null);
    setPista(null);
    setEstacion("logro");
  }

  if (enAnimada && muestra.leccionAnimada) {
    return (
      <LeccionAnimada
        leccion={muestra.leccionAnimada}
        nombreEstudiante={nombreEstudiante}
        volverHref={volverHref}
        volverTexto={volverTexto}
        modoMuestra={false}
        estrellas={estrellasMostradas}
        racha={racha}
        etapa={etapa}
        color={color}
        onTerminar={() => {
          setEnAnimada(false);
          setEstacion("retos");
          setSalto({
            titulo: mayor ? "Ahora los retos" : "¡Ahora te toca!",
            detalle: `${totalRetos} retos para practicar`,
            antes: 62,
            despues: 72,
          });
        }}
      />
    );
  }

  const textoGuiaDescubre = `${nombreEstudiante ? `Hola ${nombreEstudiante}. ` : ""}${muestra.grado}° · ${muestra.nombre}. Destapa cada paso del ejemplo antes de pasar a los retos.`;
  const pistaAdaptada = pista && retoActual
    ? adaptarResultado(muestra, retoActual.orden, pista, aciertos, estrellasMostradas, racha)
    : null;
  const correccionAdaptada = correccion && retoActual
    ? adaptarResultado(muestra, retoActual.orden, correccion, aciertos, estrellasMostradas, racha)
    : null;

  return (
    <Sonoro etapa={etapa} color={color} className="juego-shell la-shell">
      {salto && <Transicion salto={salto} alTerminar={() => setSalto(null)} />}
      <header className="juego-hud">
        <Link className="juego-salir" href={volverHref} aria-label="Volver">{volverTexto}</Link>
        <div className="juego-progreso" role="progressbar" aria-label="Avance de la lección" aria-valuenow={avance} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.max(6, avance)}%` }} />
        </div>
        <div className="juego-marcas">
          <BotonSonido />
          <span key={estrellasMostradas} className="juego-dato" aria-label={`Estrellas totales: ${estrellasMostradas}`}>★ {estrellasMostradas}</span>
          {etapa !== "peques" && <span className="juego-dato" aria-label={`Racha de días: ${racha}`}>☀ {racha}d</span>}
        </div>
      </header>

      <main ref={cuerpoRef} className="juego-cuerpo">
        <div key={clavePaso} className="juego-paso">
          {estacion === "descubre" && (
            <>
              <div className="leccion-guia la-guia">
                <div className="leccion-cara">
                  <ExploradorSvg expresion={vistos >= muestra.ejemplo.pasos.length ? "feliz" : "saludo"} tamano={52} />
                </div>
                <p ref={guiaRef} aria-live="polite">{textoGuiaDescubre}</p>
                <button type="button" className="leccion-voz" onClick={hablarGuia} aria-label="Escuchar la explicación" title="Escuchar">
                  <IconoBocina />
                </button>
              </div>
              <Descubre
                ejemplo={muestra.ejemplo}
                vistos={vistos}
                mostrarOtro={() => {
                  sonar("pieza");
                  setVistos((v) => v + 1);
                }}
              />
            </>
          )}

          {estacion === "parejas" && (
            <Parejas parejas={muestra.parejas} alCompletar={() => setUnidas(true)} />
          )}

          {estacion === "retos" && correccionAdaptada && !correccionAdaptada.correcta && (
            <section className="tarjeta centro">
              <TarjetaCorreccion correccion={correccionAdaptada} sinBoton />
            </section>
          )}

          {estacion === "retos" && correccionAdaptada && correccionAdaptada.correcta && (
            <section className="tarjeta centro acertado">
              <Confeti piezas={30} />
              <p className="ejercicio largo"><Expresion texto={correccionAdaptada.texto} /></p>
              <p className="respuesta-buena"><Expresion texto={correccionAdaptada.dada} /> ✓</p>
            </section>
          )}

          {estacion === "retos" && !correccionAdaptada && retoActual && (
            <section className="tarjeta centro reto">
              <p className="nota">{muestra.grado}° · {muestra.nombre} · Reto {retoActual.orden} de {totalRetos}</p>
              {retoActual.instruccion && <p className="instruccion">{retoActual.instruccion}</p>}
              <p className={`ejercicio ${retoActual.texto.length > 18 ? "largo" : ""}`}>
                <Expresion texto={retoActual.texto} />
              </p>
              <PanelPista pista={pistaAdaptada} />
              <form id="form-muestra" onSubmit={manejarSubmit}>
                <Respuesta
                  key={`${retoActual.orden}-${fallosReto}`}
                  formato={retoActual.formato}
                  valor={valor}
                  cambiar={setValor}
                  desactivado={enviando || !!salto}
                />
                <p className="aviso" role="alert">{aviso}</p>
              </form>
            </section>
          )}

          {estacion === "logro" && (
            <section className="tarjeta centro">
              <Logro aciertos={aciertos} total={totalRetos} racha={racha} mayor={mayor} />
            </section>
          )}
        </div>
      </main>

      <footer className={`juego-pie ${correccion ? (correccion.correcta ? "hoja bien" : "hoja mal") : ""}`}>
        {correccion && (
          <p className="hoja-titulo" role="status">
            {correccion.correcta
              ? `✓ ${animo(indiceReto + 1, mayor)}`
              : mayor ? "No era esa. Mira cómo se hace" : "¡Casi! Mira cómo se hace"}
          </p>
        )}
        <div className="juego-pie-in la-pie-acciones">
          {estacion === "descubre" && (
            <button
              key="cta-descubre"
              type="button"
              className="btn naranja juego-cta"
              disabled={vistos < muestra.ejemplo.pasos.length}
              onClick={avanzar}
            >
              {vistos < muestra.ejemplo.pasos.length
                ? "Destapa todos los pasos"
                : muestra.parejas.length >= 3
                  ? "Ir al juego de parejas"
                  : "Empezar los retos"}
            </button>
          )}
          {estacion === "parejas" && (
            <button
              key="cta-parejas"
              type="button"
              className="btn naranja juego-cta"
              disabled={!unidas}
              onClick={avanzar}
            >
              {unidas ? "Empezar los retos" : "Une todas las parejas"}
            </button>
          )}
          {estacion === "retos" && correccion && (
            <button
              key="cta-correccion"
              type="button"
              className="btn juego-cta continuar"
              onClick={avanzar}
            >
              {indiceReto + 1 < totalRetos ? "Siguiente reto" : "Ver mi logro"}
            </button>
          )}
          {estacion === "retos" && !correccion && (
            <button
              key="cta-comprobar"
              type="submit"
              form="form-muestra"
              className="btn naranja juego-cta"
              disabled={enviando || !valor.trim()}
            >
              {enviando ? "Revisando…" : "Comprobar"}
            </button>
          )}
          {estacion === "logro" && (
            <>
              <button type="button" className="btn claro" onClick={reiniciar}>
                Repetir lección
              </button>
              {siguienteSkill ? (
                <Link className="btn naranja" href={`/leccion/${siguienteSkill}`}>
                  Siguiente tema ({siguienteSkill})
                </Link>
              ) : (
                <Link className="btn naranja" href={volverHref}>
                  Volver
                </Link>
              )}
            </>
          )}
        </div>
      </footer>
    </Sonoro>
  );
}
