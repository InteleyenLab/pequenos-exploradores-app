"use client";

// Mientras no haya búsqueda se ve la portada ordenada; al buscar o filtrar, solo los resultados.
import { useState, type ReactNode } from "react";
import { CATALOGO, filtrar, type Filtros } from "../../../lib/explorar/catalogo.ts";
import { GRADOS } from "../../../lib/explorar/areas.ts";
import { Tarjeta } from "./tarjeta.tsx";

const NADA: Filtros = { texto: "", grado: "", materia: "", tipo: "", precio: "" };
const unicos = (v: string[]) => [...new Set(v)].sort((a, b) => a.localeCompare(b, "es"));

export function Buscador({ children }: { children: ReactNode }) {
  const [f, setF] = useState<Filtros>(NADA);
  const activo = Object.values(f).some((v) => v.trim() !== "");
  const resultados = filtrar(CATALOGO, f);

  const lista = (campo: keyof Filtros, etiqueta: string, opciones: [string, string][]) => (
    <label>{etiqueta}
      <select value={f[campo]} onChange={(e) => setF({ ...f, [campo]: e.target.value })}>
        <option value="">Todos</option>
        {opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );

  return (
    <>
      <section className="ex-buscador" aria-label="Buscar en Explorar">
        <div className="wrap">
          <label className="ex-texto">¿Qué quieres aprender?
            <input type="search" value={f.texto} onChange={(e) => setF({ ...f, texto: e.target.value })} placeholder="Ej. fracciones, tablas, Saber 11" />
          </label>
          <div className="ex-filtros">
            {lista("grado", "Grado", GRADOS.map((g) => [String(g.grado), g.corto]))}
            {lista("materia", "Materia o área", unicos(CATALOGO.map((c) => c.materia)).map((m) => [m, m]))}
            {lista("tipo", "Tipo", unicos(CATALOGO.map((c) => c.tipo)).map((t) => [t, t]))}
            {lista("precio", "Precio", [["Gratis", "Gratis"], ["Con plan", "Con plan"]])}
          </div>
        </div>
      </section>

      {activo ? (
        <section className="ex-bloque" aria-live="polite">
          <div className="wrap">
            <div className="ex-cab">
              <h2>{resultados.length === 1 ? "1 resultado" : `${resultados.length} resultados`}</h2>
              <button type="button" className="ex-limpiar" onClick={() => setF(NADA)}>Quitar filtros</button>
            </div>
            {resultados.length ? (
              <div className="ex-rejilla">{resultados.map((c) => <Tarjeta key={c.id} c={c} />)}</div>
            ) : (
              <p>No encontramos nada con esa búsqueda. Prueba con otra palabra o quita un filtro.</p>
            )}
          </div>
        </section>
      ) : children}
    </>
  );
}
