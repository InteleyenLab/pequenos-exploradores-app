"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PREREQUISITOS, volverA } from "../../../lib/grafo.ts";
import { instruccionDe, type SkillId } from "../../../lib/motor.ts";
import type { Calentamiento, PreguntaTarea, ResultadoRespuesta } from "../../../lib/practica.ts";
import type { LeccionPrimaria } from "../../../lib/lecciones-primaria.ts";
import type { Etapa } from "../../../lib/reglas.ts";
import { enviarRespuestaPractica } from "../../acciones.ts";
import { BotonSonido, sonar, Sonoro } from "../../componentes/sonidos.tsx";
import { animo, BotonesFinal, Confeti, Logro, Transicion, type Salto } from "../../componentes/fiesta.tsx";
import { Expresion } from "../../componentes/mate.tsx";
import { Respuesta } from "../../componentes/respuesta.tsx";
import { Explicar } from "../../ruta/[skill]/explicar.tsx";
import { Ayudante } from "./ayudante.tsx";
import { Descubre, Parejas } from "./calentamiento.tsx";
import { PanelPista, TarjetaCorreccion } from "./escalera.tsx";
import { LeccionAnimada } from "./leccion-animada.tsx";

type Estacion = "descubre" | "parejas" | "retos";

export function ClientePractica({
  tareaId,
  inicial,
  calentamiento = null,
  leccionInicial = null,
  nombreEstudiante,
  etapa = "primaria",
  estrellasIniciales = 0,
  rachaInicial = 0,
  meta,
  color,
  conIA = false,
}: {
  tareaId: string;
  inicial: PreguntaTarea;
  calentamiento?: Calentamiento | null;
  leccionInicial?: LeccionPrimaria | null;
  nombreEstudiante?: string;
  etapa?: Etapa;
  estrellasIniciales?: number;
  rachaInicial?: number;
  meta?: string;
  color?: string | null;
  conIA?: boolean;
}) {
  const mayor = etapa === "bachillerato" || etapa === "media";
  // Se guarda al entrar: al responder, el servidor deja de enviarlo y no debe cambiar la pantalla
  const [previo] = useState(calentamiento);
  const [enLeccion, setEnLeccion] = useState(Boolean(leccionInicial && !inicial.terminada && inicial.orden === 1));
  const [estacion, setEstacion] = useState<Estacion>(previo && !inicial.terminada ? "descubre" : "retos");
  const [vistos, setVistos] = useState(0);
  const [unidas, setUnidas] = useState(false);
  const [pregunta, setPregunta] = useState<PreguntaTarea>(inicial);
  const [pista, setPista] = useState<ResultadoRespuesta | null>(null);
  const [correccion, setCorreccion] = useState<ResultadoRespuesta | null>(null);
  const [salto, setSalto] = useState<Salto | null>(() =>
    !inicial.terminada && inicial.orden === 1
      ? { titulo: mayor ? "Nueva práctica" : "¡Nuevo reto!", detalle: inicial.nombre, antes: 0, despues: 4 }
      : null,
  );
  const [valor, setValor] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [seguidas, setSeguidas] = useState(0);
  const [estrellas, setEstrellas] = useState(estrellasIniciales);
  const [racha, setRacha] = useState(rachaInicial);
  const siguienteRef = useRef<HTMLButtonElement>(null);
  const cuerpoRef = useRef<HTMLElement>(null);

  useEffect(() => {
    cuerpoRef.current?.scrollTo({ top: 0, behavior: "instant" });
    if (!salto && correccion) siguienteRef.current?.focus({ preventScroll: true });
  }, [salto, correccion, pregunta, estacion]);

  // Las estaciones ocupan la primera parte de la barra; los retos, el resto
  const base = previo ? 30 : 0;
  const total = pregunta.total;
  const avanceRetos = (hechos: number) => Math.round(base + (hechos / Math.max(1, total)) * (100 - base));
  const avance = pregunta.terminada && !correccion
    ? 100
    : estacion === "descubre"
      ? 5 + vistos * 3
      : estacion === "parejas"
        ? unidas ? base : 18
        : pregunta.terminada
          ? 100
          : avanceRetos(pregunta.orden - 1 + (correccion ? 0.5 : 0));

  async function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando || pregunta.terminada || !valor.trim()) return;
    setEnviando(true);
    setAviso("");
    const res = await enviarRespuestaPractica(tareaId, pregunta.orden, valor).catch(() => null);
    setEnviando(false);
    if (!res) return setAviso("No hay conexión. Intenta de nuevo.");
    if (res.error) return setAviso(res.error);
    const r = res.resultado;
    if (!r) return;
    setEstrellas(r.estrellasTotales);
    setRacha(r.racha);
    setValor("");
    if (r.fase === "pista") {
      sonar("pista");
      setSeguidas(0);
      setPista(r);
      setPregunta(r.siguiente);
      return;
    }
    const van = r.correcta ? seguidas + 1 : 0;
    setSeguidas(van);
    sonar(!r.correcta ? "error" : van >= 3 ? "combo" : "acierto");
    setPista(null);
    setCorreccion(r);
  }

  function avanzar() {
    if (estacion === "descubre") {
      sonar("salto");
      setEstacion(previo?.parejas.length ? "parejas" : "retos");
      return;
    }
    if (estacion === "parejas") {
      setSalto({ titulo: mayor ? "Ahora los retos" : "¡Ahora te toca!", detalle: `${total} retos`, antes: 18, despues: base });
      setEstacion("retos");
      return;
    }
    if (!correccion) return;
    const sigue = correccion.siguiente;
    // La pantalla de ánimo aparece antes del repaso sin ayuda y a mitad de camino
    if (!sigue.terminada && (sigue.esRefuerzo || sigue.orden === Math.ceil(sigue.total / 2) + 1)) {
      setSalto({
        titulo: sigue.esRefuerzo ? "¡Ahora te toca!" : mayor ? "Vas por la mitad" : "¡Ya vas por la mitad!",
        detalle: sigue.esRefuerzo ? "Uno parecido, sin ayuda" : animo(correccion.orden, mayor),
        antes: avance,
        despues: avanceRetos(sigue.orden - 1),
      });
    }
    setPregunta(sigue);
    setCorreccion(null);
    setValor("");
    setAviso("");
  }

  // Si ya se equivocó, puede ir a ver qué le falta de la base; la práctica queda guardada
  const noEntiendo = PREREQUISITOS[pregunta.skill].length > 0 && (
    <Link className="no-entiendo" href={`/ruta/${pregunta.skill}`}>¿No lo entiendes? Mira por dónde empezar</Link>
  );
  const instruccion = pregunta.terminada ? null : instruccionDe(pregunta.skill as SkillId, pregunta.texto);
  const clave = estacion !== "retos"
    ? estacion
    : correccion
      ? `corr-${correccion.orden}-${correccion.fase}`
      : pregunta.terminada
        ? "logro"
        : `${pregunta.orden}-${pregunta.esRefuerzo ? "r" : "n"}`;

  if (enLeccion && leccionInicial) {
    return (
      <LeccionAnimada
        leccion={leccionInicial}
        nombreEstudiante={nombreEstudiante}
        estrellas={estrellas}
        racha={racha}
        etapa={etapa}
        color={color}
        onTerminar={() => {
          setEnLeccion(false);
          setEstacion("retos");
          setSalto({ titulo: mayor ? "Ahora los retos" : "¡Ahora te toca!", detalle: `${pregunta.total} retos`, antes: 30, despues: 36 });
        }}
      />
    );
  }

  return (
    <Sonoro etapa={etapa} color={color} className="juego-shell">
      {salto && <Transicion salto={salto} alTerminar={() => setSalto(null)} />}
      <header className="juego-hud">
        <Link className="juego-salir" href="/inicio" aria-label="Volver al inicio">←</Link>
        <div className="juego-progreso" role="progressbar" aria-label="Avance de la práctica" aria-valuenow={avance} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.max(4, avance)}%` }} />
        </div>
        <div className="juego-marcas">
          <BotonSonido />
          <span key={estrellas} className="juego-dato" aria-label={`Estrellas totales: ${estrellas}`}>★ {estrellas}</span>
          {etapa !== "peques" && <span className="juego-dato" aria-label={`Racha de días: ${racha}`}>☀ {racha}d</span>}
        </div>
      </header>

      <main ref={cuerpoRef} className="juego-cuerpo">
        <div key={clave} className="juego-paso">
          {estacion === "descubre" && previo ? (
            <Descubre
              ejemplo={previo.ejemplo}
              vistos={vistos}
              mostrarOtro={() => {
                sonar("pieza");
                setVistos((v) => v + 1);
              }}
            />
          ) : estacion === "parejas" && previo ? (
            <Parejas parejas={previo.parejas} alCompletar={() => setUnidas(true)} />
          ) : correccion && !correccion.correcta ? (
            <section className="tarjeta centro">
              <TarjetaCorreccion correccion={correccion} sinBoton />
              {conIA && <Explicar skill={pregunta.skill} meta={meta ?? pregunta.skill} />}
              {noEntiendo}
            </section>
          ) : correccion ? (
            <section className="tarjeta centro acertado">
              {seguidas >= 3 && <Confeti piezas={30} />}
              <p className="ejercicio largo"><Expresion texto={correccion.texto} /></p>
              <p className="respuesta-buena"><Expresion texto={correccion.dada} /> ✓</p>
            </section>
          ) : pregunta.terminada ? (
            <section className="tarjeta centro">
              <Logro aciertos={pregunta.aciertos} total={pregunta.total} racha={racha} mayor={mayor} />
            </section>
          ) : (
            <section className="tarjeta centro reto">
              <p className="nota">{pregunta.nombre} · {pregunta.orden} de {pregunta.total}</p>
              {pregunta.esRefuerzo && <p className="insignia docente">Uno parecido, ahora sin ayuda</p>}
              {instruccion && <p className="instruccion">{instruccion}</p>}
              <p className={`ejercicio ${pregunta.texto.length > 18 ? "largo" : ""}`}><Expresion texto={pregunta.texto} /></p>
              <PanelPista pista={pista} />
              {!pregunta.esRefuerzo && (
                // La clave cambia en cada intento: vuelve a contar el tiempo antes de ofrecer la mano
                <Ayudante key={`${clave}-${pregunta.intento}`} tareaId={tareaId} conIA={conIA} fallo={!!pista} />
              )}
              {pista && noEntiendo}
              <form id="form-practica" onSubmit={manejarSubmit}>
                <Respuesta
                  // Cada intento empieza limpio
                  key={`${clave}-${pregunta.intento}`}
                  formato={pregunta.formato}
                  valor={valor}
                  cambiar={setValor}
                  desactivado={enviando || !!salto}
                />
                <p className="aviso" role="alert">{aviso}</p>
              </form>
            </section>
          )}
        </div>
      </main>

      <footer className={`juego-pie ${correccion ? (correccion.correcta ? "hoja bien" : "hoja mal") : ""}`}>
        {correccion && (
          <p className="hoja-titulo" role="status">
            {correccion.correcta
              ? seguidas >= 3
                ? `🔥 ${seguidas} seguidas`
                : `✓ ${animo(correccion.orden, mayor)}`
              : mayor ? "No era esa. Mira cómo se hace" : "¡Casi! Mira cómo se hace"}
          </p>
        )}
        <div className="juego-pie-in">
          {/* Las claves evitan que React convierta "Continuar" en "Comprobar" en pleno toque y envíe la respuesta vacía */}
          {estacion !== "retos" ? (
            <button
              key={estacion}
              type="button"
              className="btn naranja juego-cta"
              disabled={estacion === "descubre" ? !!previo && vistos < previo.ejemplo.pasos.length : !unidas}
              onClick={avanzar}
            >
              Continuar
            </button>
          ) : correccion ? (
            <button key="avanzar" ref={siguienteRef} type="button" className="btn juego-cta continuar" onClick={avanzar}>
              {correccion.fase === "solucion" ? "Probar uno parecido sin ayuda" : correccion.siguiente.terminada ? "Ver mi logro" : "Continuar"}
            </button>
          ) : pregunta.terminada ? (
            <BotonesFinal tareaId={tareaId} ruta={volverA(pregunta.skill, pregunta.aciertos, pregunta.total, meta)} />
          ) : (
            <button key="revisar" className="btn naranja juego-cta" type="submit" form="form-practica" disabled={enviando || !valor.trim()}>
              {enviando ? "Revisando…" : "Comprobar"}
            </button>
          )}
        </div>
      </footer>
    </Sonoro>
  );
}
