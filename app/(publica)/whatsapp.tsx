"use client";

import { useState, type FormEvent } from "react";
import { mensajeConsulta, NUMERO_WHATSAPP, urlWhatsApp } from "../../lib/whatsapp.ts";

const GRADOS = [
  "1° a 3° de primaria",
  "4° o 5° de primaria",
  "6° a 9° de bachillerato",
  "10° u 11° de bachillerato",
] as const;

const MATERIAS = ["Matemáticas", "Lengua", "Biología", "Otra materia"] as const;

export function FormularioWhatsApp() {
  const [grado, setGrado] = useState<string>("6° a 9° de bachillerato");
  const [materia, setMateria] = useState<string>("Matemáticas");

  function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    window.open(urlWhatsApp(mensajeConsulta(grado, materia)), "_blank", "noopener,noreferrer");
  }

  return (
    <form className="ask" id="escribir" onSubmit={manejarEnvio}>
      <h2>Cuéntanos qué necesita</h2>
      <label htmlFor="grado">Grado</label>
      <select id="grado" name="grado" value={grado} onChange={(e) => setGrado(e.target.value)}>
        {GRADOS.map((g) => (
          <option key={g} value={g}>{g}</option>
        ))}
      </select>
      <label htmlFor="materia">Materia</label>
      <select id="materia" name="materia" value={materia} onChange={(e) => setMateria(e.target.value)}>
        {MATERIAS.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
      <button className="btn btn-orange" type="submit">Preguntar por WhatsApp</button>
      <p className="fine">Se abre WhatsApp con el mensaje listo. Esta página no guarda tus datos.</p>
      <noscript>
        <p><a href={`https://wa.me/${NUMERO_WHATSAPP}`}>Escribir al 300 785 6514</a></p>
      </noscript>
    </form>
  );
}
