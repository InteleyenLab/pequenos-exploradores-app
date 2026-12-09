"use client";

// Arma el mensaje y abre WhatsApp o el correo de la persona. No se guarda nada.
import { type FormEvent } from "react";
import { mensajeConsulta, NUMERO_WHATSAPP, urlWhatsApp } from "../../../lib/whatsapp.ts";

const CORREO = "info.pexploradores@gmail.com";
const GRADOS = ["1° a 3° de primaria", "4° o 5° de primaria", "6° a 9° de bachillerato", "10° u 11° de bachillerato"];
const MATERIAS = ["Matemáticas", "Lengua", "Biología", "Otra materia"];
const INTERESES = ["Aún no sé", "Plan Explorador (1 estudiante)", "Plan Explorador para 2 a 4 estudiantes", "Guía Virtual (clases virtuales)", "Guía en Casa (clases en casa)", "Colegio o grupo"];

export function FormularioContacto() {
  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const via = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const f = new FormData(e.currentTarget);
    const dato = (k: string) => String(f.get(k) ?? "").trim();
    const texto = mensajeConsulta(dato("grado"), dato("materia"), {
      nombre: dato("nombre"),
      interes: dato("interes"),
      mensaje: dato("mensaje"),
    });
    if (via === "correo") window.location.assign(`mailto:${CORREO}?subject=${encodeURIComponent("Consulta desde la página")}&body=${encodeURIComponent(texto)}`);
    else window.open(urlWhatsApp(texto), "_blank", "noopener,noreferrer");
  }

  const lista = (nombre: string, etiqueta: string, opciones: string[], porDefecto = opciones[0]) => (
    <>
      <label htmlFor={nombre}>{etiqueta}</label>
      <select id={nombre} name={nombre} defaultValue={porDefecto}>
        {opciones.map((o) => <option key={o}>{o}</option>)}
      </select>
    </>
  );

  return (
    <form className="ask" onSubmit={enviar}>
      <h2>Escríbenos</h2>
      <label htmlFor="nombre">Tu nombre (adulto)</label>
      <input id="nombre" name="nombre" maxLength={60} autoComplete="name" required />
      {lista("grado", "Grado del estudiante", GRADOS, GRADOS[2])}
      {lista("materia", "Materia", MATERIAS)}
      {lista("interes", "Qué te interesa", INTERESES)}
      <label htmlFor="mensaje">Tu mensaje (opcional)</label>
      <textarea id="mensaje" name="mensaje" rows={4} maxLength={600} />
      <button className="btn btn-orange" type="submit" value="whatsapp">Enviar por WhatsApp</button>
      <button className="btn btn-white borde" type="submit" value="correo">Enviar por correo</button>
      <p className="fine">Se abre tu WhatsApp o tu correo con el mensaje listo. Esta página no guarda tus datos.</p>
      <noscript>
        <p><a href={`https://wa.me/${NUMERO_WHATSAPP}`}>Escribir al 300 785 6514</a></p>
      </noscript>
    </form>
  );
}
