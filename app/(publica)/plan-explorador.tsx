"use client";

// Una sola tarjeta: al sumar estudiantes cambian el nombre, lo que incluye y el precio.
import { useState } from "react";
import { ESTUDIANTES_EXPLORADOR_MAX, PRECIOS_EXPLORADOR, nombreExplorador, pesos, precioExplorador } from "../../lib/reglas.ts";
import { mensajeExplorador, urlWhatsApp } from "../../lib/whatsapp.ts";

export function PlanExplorador() {
  const [n, setN] = useState(1);
  const precio = precioExplorador(n);
  const porEstudiante = Math.round(precio / n);
  const ahorro = PRECIOS_EXPLORADOR[0] * n - precio;
  return (
    <article className="plan">
      <p className="tag">{n === 1 ? "Para practicar" : `Para ${n} estudiantes`}</p>
      <h3 aria-live="polite">{nombreExplorador(n)}</h3>

      <h4>{n === 1 ? "Incluye" : "Aprender acompañados"}</h4>
      {n === 1 ? (
        <ul>
          <li>La plataforma de práctica de matemáticas, de 1° a 11°.</li>
          <li>Diagnóstico para saber por dónde empezar.</li>
          <li>Lecciones interactivas con retos, estrellas y logros.</li>
          <li>La familia ve el avance.</li>
          <li>No incluye docente.</li>
        </ul>
      ) : (
        <ul>
          <li>Todo lo del plan Explorador para {n} estudiantes.</li>
          <li>Un solo pago al mes por toda la familia.</li>
          <li>Cada estudiante con su propio avance y sus retos.</li>
          <li><strong>Un adulto de la familia debe acompañarlos.</strong></li>
          <li>No incluye docente.</li>
        </ul>
      )}

      <div className="selector-clases" role="group" aria-label="Estudiantes en el plan Explorador">
        <button type="button" onClick={() => setN(n - 1)} disabled={n <= 1} aria-label="Un estudiante menos">−</button>
        <p aria-live="polite"><strong>{n}</strong> {n === 1 ? "estudiante" : "estudiantes"}</p>
        <button type="button" onClick={() => setN(n + 1)} disabled={n >= ESTUDIANTES_EXPLORADOR_MAX} aria-label="Un estudiante más">+</button>
      </div>

      <p className="price" aria-live="polite">
        Precio al mes<strong>{pesos(precio)} COP</strong>
        <small>{n > 1 ? `${pesos(porEstudiante)} por estudiante · la familia ahorra ${pesos(ahorro)} al mes` : "Se paga mes a mes, sin permanencia."}</small>
      </p>
      <a className="btn btn-pay" href={urlWhatsApp(mensajeExplorador(n, pesos(precio)))} target="_blank" rel="noopener noreferrer">Quiero este plan</a>
    </article>
  );
}
