"use client";

// La familia elige cuántas clases quiere y el precio cambia al momento.
import { useState } from "react";
import { CLASES_MAX, CLASES_MIN, PLANES, pesos, precioDe, type Plan } from "../../lib/reglas.ts";
import { mensajePlanConClases, urlWhatsApp } from "../../lib/whatsapp.ts";

export function PlanConClases({ plan }: { plan: Plan }) {
  const [clases, setClases] = useState(CLASES_MIN);
  const precio = pesos(precioDe(plan, clases));
  return (
    <>
      <div className="selector-clases" role="group" aria-label={`Clases al mes del plan ${plan}`}>
        <button type="button" onClick={() => setClases(clases - 1)} disabled={clases <= CLASES_MIN} aria-label="Una clase menos">−</button>
        <p aria-live="polite"><strong>{clases}</strong> clases al mes</p>
        <button type="button" onClick={() => setClases(clases + 1)} disabled={clases >= CLASES_MAX} aria-label="Una clase más">+</button>
      </div>
      <p className="price" aria-live="polite">
        Precio mensual<strong>{precio} COP</strong>
        <small>Mínimo {CLASES_MIN} clases. Cada clase adicional: {pesos(PLANES[plan].extra)}</small>
      </p>
      <a className="btn btn-pay" href={urlWhatsApp(mensajePlanConClases(plan, clases, precio))} target="_blank" rel="noopener noreferrer">
        Quiero este plan
      </a>
    </>
  );
}
