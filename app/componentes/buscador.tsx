"use client";

// Buscar y filtrar una lista que ya llegó del servidor. Cada elemento marca data-busca y data-grupo.
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Buscador({ filtros = [], etiqueta = "Buscar estudiante", children }: { filtros?: [grupo: string, texto: string][]; etiqueta?: string; children: ReactNode }) {
  const [texto, setTexto] = useState("");
  const [grupo, setGrupo] = useState("");
  const [vacio, setVacio] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const limpio = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const buscado = limpio(texto.trim());
    let visibles = 0;
    const todos = caja.current?.querySelectorAll<HTMLElement>("[data-busca]") ?? [];
    todos.forEach((el) => {
      const si = limpio(el.dataset.busca ?? "").includes(buscado) && (!grupo || el.dataset.grupo === grupo);
      el.hidden = !si;
      if (si) visibles++;
    });
    setVacio(todos.length > 0 && visibles === 0);
  });

  return (
    <div className="buscador">
      <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={`🔎 ${etiqueta}`} aria-label={etiqueta} />
      {filtros.length > 0 && (
        <div className="fichas-filtro" role="group" aria-label="Filtrar">
          {[["", "Todos"] as [string, string], ...filtros].map(([g, t]) => (
            <button key={g} type="button" aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{t}</button>
          ))}
        </div>
      )}
      <div ref={caja} className="buscador-lista">{children}</div>
      {vacio && <p className="nota">Nadie coincide con la búsqueda.</p>}
    </div>
  );
}
