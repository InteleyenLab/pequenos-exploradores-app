"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PreguntaTarea, ResultadoRespuesta } from "../../../lib/practica.ts";
import { enviarRespuestaPractica } from "../../acciones.ts";
import { BotonSonido, despertarSonido, sonar } from "../../componentes/sonidos.tsx";
import { animo, BotonesFinal, Logro, Transicion, type Salto } from "../../componentes/fiesta.tsx";
import { Expresion } from "../../componentes/mate.tsx";
import { TeclasMate } from "../../componentes/teclas.tsx";
import { PanelPista, TarjetaCorreccion } from "./escalera.tsx";

export function ClientePractica({
  tareaId,
  inicial,
  estrellasIniciales = 0,
  rachaInicial = 0,
  mayor = false,
}: {
  tareaId: string;
  inicial: PreguntaTarea;
  estrellasIniciales?: number;
  rachaInicial?: number;
  mayor?: boolean;
}) {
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
  const [estrellas, setEstrellas] = useState(estrellasIniciales);
  const [racha, setRacha] = useState(rachaInicial);
  const inputRef = useRef<HTMLInputElement>(null);
  const siguienteRef = useRef<HTMLButtonElement>(null);
  const cuerpoRef = useRef<HTMLElement>(null);

  useEffect(() => {
    cuerpoRef.current?.scrollTo({ top: 0, behavior: "instant" });
    if (salto) return;
    if (correccion) siguienteRef.current?.focus({ preventScroll: true });
    else if (!pregunta.terminada) inputRef.current?.focus({ preventScroll: true });
  }, [salto, correccion, pregunta, pista]);

  const avance = pregunta.terminada
    ? 100
    : Math.round(((pregunta.orden - 1 + (correccion ? 0.5 : 0)) / Math.max(1, pregunta.total)) * 100);

  async function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando || pregunta.terminada) return;
    if (!valor.trim()) {
      setAviso("Escribe un número, por ejemplo 7, -3 o 3/4.");
      inputRef.current?.focus();
      return;
    }
    setEnviando(true);
    setAviso("");
    const res = await enviarRespuestaPractica(tareaId, pregunta.orden, valor).catch(() => null);
    setEnviando(false);
    if (!res) {
      setAviso("No hay conexión. Intenta de nuevo.");
      return;
    }
    if (res.error) {
      setAviso(res.error);
      inputRef.current?.focus();
      return;
    }
    if (!res.resultado) return;
    setEstrellas(res.resultado.estrellasTotales);
    setRacha(res.resultado.racha);
    sonar(res.resultado.fase !== "pista" && res.resultado.correcta ? "acierto" : "casi");
    if (res.resultado.fase === "pista") {
      setPista(res.resultado);
      setPregunta(res.resultado.siguiente);
      setValor("");
    } else {
      setPista(null);
      setCorreccion(res.resultado);
    }
  }

  function avanzar() {
    if (!correccion) return;
    const sigue = correccion.siguiente;
    if (!sigue.terminada) {
      setSalto({
        titulo: correccion.fase === "solucion" ? "¡Ahora te toca!" : correccion.correcta ? animo(correccion.orden, mayor) : "¡Seguimos!",
        detalle: sigue.esRefuerzo ? "Uno parecido, sin ayuda" : `Reto ${sigue.orden} de ${sigue.total}`,
        antes: avance,
        despues: Math.round(((sigue.orden - (sigue.esRefuerzo ? 0.5 : 1)) / Math.max(1, sigue.total)) * 100),
      });
    }
    setPregunta(sigue);
    setCorreccion(null);
    setValor("");
    setAviso("");
  }

  const instruccion = pregunta.terminada || pregunta.texto.startsWith("Completa")
    ? null
    : pregunta.texto.includes("=")
      ? "¿Cuánto vale x?"
      : "Calcula:";

  return (
    <div className="juego-shell" data-nivel={mayor ? "bachillerato" : "primaria"} onPointerDownCapture={despertarSonido} onKeyDownCapture={despertarSonido}>
      {salto && <Transicion salto={salto} alTerminar={() => setSalto(null)} />}
      <header className="juego-hud">
        <Link className="juego-salir" href="/inicio" aria-label="Volver al inicio">←</Link>
        <div className="juego-progreso" role="progressbar" aria-label="Avance de la práctica" aria-valuenow={avance} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.max(4, avance)}%` }} />
        </div>
        <div className="juego-marcas">
          <BotonSonido />
          <span key={estrellas} className="juego-dato" aria-label={`Estrellas totales: ${estrellas}`}>★ {estrellas}</span>
          <span className="juego-dato" aria-label={`Racha de días: ${racha}`}>☀ {racha}d</span>
        </div>
      </header>

      <main ref={cuerpoRef} className="juego-cuerpo">
        <div
          key={correccion ? `corr-${correccion.orden}-${correccion.fase}` : pregunta.terminada ? "logro" : `${pregunta.orden}-${pregunta.esRefuerzo ? "r" : "n"}`}
          className="juego-paso"
        >
          <section className="tarjeta centro">
            {correccion ? (
              <TarjetaCorreccion correccion={correccion} sinBoton celebrar />
            ) : pregunta.terminada ? (
              <Logro aciertos={pregunta.aciertos} total={pregunta.total} racha={racha} mayor={mayor} />
            ) : (
              <>
                <p className="nota">{pregunta.nombre} · {pregunta.orden} de {pregunta.total}</p>
                {pregunta.esRefuerzo && <p className="insignia docente">Uno parecido, ahora sin ayuda</p>}
                {instruccion && <p>{instruccion}</p>}
                <p className="ejercicio"><Expresion texto={pregunta.texto} /></p>
                <PanelPista pista={pista} />
                <form id="form-practica" onSubmit={manejarSubmit}>
                  <label className="campo" htmlFor="respuesta">
                    <span>Tu respuesta</span>
                    <input
                      ref={inputRef}
                      id="respuesta"
                      name="respuesta"
                      value={valor}
                      onChange={(e) => setValor(e.target.value)}
                      inputMode="decimal"
                      enterKeyHint="send"
                      autoComplete="off"
                      disabled={enviando}
                    />
                  </label>
                  <TeclasMate inputRef={inputRef} valor={valor} cambiar={setValor} desactivado={enviando} />
                  <p className="aviso" role="alert">{aviso}</p>
                </form>
              </>
            )}
          </section>
        </div>
      </main>

      <footer className="juego-pie">
        <div className="juego-pie-in">
          {/* Las claves evitan que React convierta "Siguiente" en "Revisar" en pleno toque y envíe la respuesta vacía */}
          {correccion ? (
            <button key="avanzar" ref={siguienteRef} type="button" className="btn naranja juego-cta" onClick={avanzar}>
              {correccion.fase === "solucion" ? "Probar uno parecido sin ayuda" : correccion.siguiente.terminada ? "Ver mi logro" : "Siguiente"}
            </button>
          ) : pregunta.terminada ? (
            <BotonesFinal tareaId={tareaId} />
          ) : (
            <button key="revisar" className="btn naranja juego-cta" type="submit" form="form-practica" disabled={enviando}>
              {enviando ? "Revisando…" : "Revisar"}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
