"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Contenido } from "../../../lib/explorar/catalogo.ts";
import { enviarAviso, type ResultadoContacto } from "../../acciones.ts";
import { Ilustracion } from "./ilustracion.tsx";

function Avisame({ c }: { c: Contenido }) {
  const [r, accion, enviando] = useActionState<ResultadoContacto, FormData>(enviarAviso, {});
  if (r.enviado) return <p className="ex-ok" role="status">Listo. Te avisaremos.</p>;
  return (
    <details className="ex-avisame">
      <summary>Avísame cuando esté</summary>
      <form action={accion}>
        <input type="hidden" name="tema" value={c.titulo} />
        <label>Celular o correo (de un adulto)
          <input name="contacto" required maxLength={80} placeholder="300 123 4567" />
        </label>
        <label className="ex-check">
          <input type="checkbox" name="adulto" value="si" required />
          <span>Soy adulto y autorizo usar este dato para avisarme. <Link href="/privacidad">Privacidad</Link></span>
        </label>
        <div className="ex-trampa" aria-hidden="true"><input name="sitio_web" tabIndex={-1} autoComplete="off" /></div>
        {r.error && <p className="ex-error" role="alert">{r.error}</p>}
        <button className="ex-btn" disabled={enviando}>{enviando ? "Enviando…" : "Avísame"}</button>
      </form>
    </details>
  );
}

const ACCION: Partial<Record<Contenido["tipo"], string>> = { "Lección": "Empezar lección", Herramienta: "Abrir herramienta", "Orientación": "Pedirlo", Clases: "Ver planes" };

export function Tarjeta({ c }: { c: Contenido }) {
  const grados = c.grados.length === 0 ? "Para todos" : c.grados.length === 1 ? (c.grados[0] === 0 ? "Preescolar" : `${c.grados[0]}°`) : `${c.grados[0]}° a ${c.grados[c.grados.length - 1]}°`;
  return (
    <article className={c.href ? "ex-tarjeta" : "ex-tarjeta pronto"}>
      <Ilustracion id={c.id} />
      <p className="ex-tipo"><span>{c.tipo}</span>{c.href ? <b>{c.precio}</b> : <b>Próximamente</b>}</p>
      <h3>{c.titulo}</h3>
      <p className="ex-meta">{grados}{c.duracion ? ` · ${c.duracion}` : ""}{grados === c.materia ? "" : ` · ${c.materia}`}</p>
      <p>{c.resumen}</p>
      <ul>{c.aprendera.map((a) => <li key={a}>{a}</li>)}</ul>
      {c.href ? <Link className="ex-btn" href={c.href}>{ACCION[c.tipo] ?? "Abrir"}</Link> : <Avisame c={c} />}
    </article>
  );
}
