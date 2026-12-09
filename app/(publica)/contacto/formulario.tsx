"use client";

// El mensaje queda en el buzón de la dirección; no se abre WhatsApp ni el correo de la persona.
import Link from "next/link";
import { useActionState, useState } from "react";
import { GRADOS_CONTACTO, INTERESES_CONTACTO, MATERIAS_CONTACTO } from "../../../lib/contacto-opciones.ts";
import { enviarContacto, type ResultadoContacto } from "../../acciones.ts";

const MAXIMO = 600;

export function FormularioContacto() {
  const [r, accion, enviando] = useActionState<ResultadoContacto, FormData>(enviarContacto, {});
  const [largo, setLargo] = useState(0);
  const [version, setVersion] = useState(0);

  if (r.enviado) {
    return (
      <div className="ask ask-ok" role="status" key={version}>
        <span className="ask-ok-icono" aria-hidden="true">✓</span>
        <h2>¡Mensaje recibido!</h2>
        <p>Gracias por escribirnos. La dirección de la escuela lo leerá y te responderá pronto, por el celular o el correo que dejaste.</p>
        <Link className="btn btn-orange" href="/">Volver al inicio</Link>
        <button type="button" className="enlace-suave" onClick={() => { setVersion(version + 1); location.reload(); }}>Enviar otro mensaje</button>
      </div>
    );
  }

  const lista = (nombre: string, etiqueta: string, opciones: readonly string[], porDefecto = opciones[0]) => (
    <div className="ask-campo">
      <label htmlFor={nombre}>{etiqueta}</label>
      <select id={nombre} name={nombre} defaultValue={porDefecto}>
        {opciones.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <form className="ask" action={accion}>
      <h2>Cuéntanos qué necesitas</h2>
      <div className="ask-campo">
        <label htmlFor="nombre">Tu nombre (adulto)</label>
        <input id="nombre" name="nombre" maxLength={60} autoComplete="name" required placeholder="Ej. Ana Gómez" />
      </div>
      <div className="ask-campo">
        <label htmlFor="contacto">Celular o correo para responderte</label>
        <input id="contacto" name="contacto" maxLength={80} autoComplete="email" required placeholder="Ej. 300 123 4567 o ana@correo.com" />
      </div>
      <div className="ask-par">
        {lista("grado", "Grado del estudiante", GRADOS_CONTACTO, GRADOS_CONTACTO[2])}
        {lista("materia", "Materia", MATERIAS_CONTACTO)}
      </div>
      {lista("interes", "Qué te interesa", INTERESES_CONTACTO)}
      <div className="ask-campo">
        <label htmlFor="mensaje">Tu mensaje (opcional)</label>
        <textarea id="mensaje" name="mensaje" rows={4} maxLength={MAXIMO} onChange={(e) => setLargo(e.target.value.length)} placeholder="Cuéntanos la edad, qué le cuesta o qué horario prefieres." />
        <span className="ask-contador" aria-live="polite">{largo}/{MAXIMO}</span>
      </div>
      {/* Casilla oculta: solo la rellenan los programas automáticos */}
      <div className="ask-trampa" aria-hidden="true">
        <label htmlFor="sitio_web">Sitio web</label>
        <input id="sitio_web" name="sitio_web" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="ask-acepta">
        <input type="checkbox" name="acepta" value="si" required />
        <span>Acepto que la escuela guarde estos datos para responderme. <Link href="/privacidad">Ver política de privacidad</Link></span>
      </label>
      <p className="aviso-contacto" role="alert">{r.error}</p>
      <button className="btn btn-orange" type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Enviar mensaje"}</button>
      <p className="fine">Solo la dirección de la escuela lee tu mensaje. No te escribiremos para vender nada.</p>
    </form>
  );
}
