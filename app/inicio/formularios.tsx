"use client";

import { useActionState, type ReactNode } from "react";
import { CLASES_MAX, CLASES_MIN } from "../../lib/reglas.ts";
import { cambiarTambienDocente, cerrarSesion, crearCoordinacion, crearDocente, inscribir, nuevaClave, type Resultado, type ResultadoAviso } from "../acciones.ts";

export function Salir() {
  async function salir() {
    await cerrarSesion().catch(() => {});
    await fetch("/api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    window.location.assign("/entrar");
  }
  return <button type="button" className="btn naranja" onClick={salir}>Salir</button>;
}

// Guarda apenas se elige otra opción
export function Selector({ name, valor, opciones, etiqueta }: { name: string; valor: string; etiqueta: string; opciones: [string, string][] }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      <select key={valor} name={name} defaultValue={valor} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        {opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

function Claves({ r }: { r: Resultado }) {
  if (r.error) return <p className="aviso" role="alert">{r.error}</p>;
  if (!r.credenciales) return null;
  return (
    <div className="claves" role="status">
      <strong>Anota y entrega ahora. La clave no se vuelve a mostrar.</strong>
      {r.credenciales.map((c) => (
        <p key={c.usuario}>{c.nombre}<br />Usuario: <code>{c.usuario}</code><br />Clave: <code>{c.clave}</code></p>
      ))}
    </div>
  );
}

function ConClaves({ accion, titulo, boton, children }: { accion: (r: Resultado, f: FormData) => Promise<Resultado>; titulo: string; boton: string; children: ReactNode }) {
  const [r, enviar, enviando] = useActionState(accion, {});
  return (
    <form className="tarjeta" action={enviar}>
      <h2>{titulo}</h2>
      {children}
      <button className="btn naranja" disabled={enviando}>{enviando ? "Guardando…" : boton}</button>
      <Claves r={r} />
    </form>
  );
}

export function Inscripcion({ acudientes, planes }: { acudientes: [string, string][]; planes: string[] }) {
  return (
    <ConClaves accion={inscribir} titulo="Nueva inscripción" boton="Inscribir">
      <label className="campo"><span>Apodo del estudiante</span><input name="alias" maxLength={30} required /></label>
      <label className="campo"><span>Grado</span>
        <select name="grado" defaultValue="6">{Array.from({ length: 11 }, (_, i) => <option key={i} value={i + 1}>{i + 1}°</option>)}</select>
      </label>
      <label className="campo"><span>Plan</span>
        <select name="plan" defaultValue="Guía Virtual">{planes.map((p) => <option key={p}>{p}</option>)}</select>
      </label>
      <label className="campo"><span>Clases al mes (planes con clases)</span>
        <input name="clases" type="number" min={CLASES_MIN} max={CLASES_MAX} defaultValue={CLASES_MIN} required />
      </label>
      <label className="campo"><span>Acudiente que ya tiene cuenta</span>
        <select name="acudienteId"><option value="">Es nuevo</option>{acudientes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
      </label>
      <label className="campo"><span>Nombre del acudiente nuevo</span><input name="acudiente" maxLength={30} /></label>
    </ConClaves>
  );
}

export function NuevoDocente({ docentes }: { docentes: string[] }) {
  return (
    <ConClaves accion={crearDocente} titulo="Docentes" boton="Agregar docente">
      <ul className="simple">{docentes.map((d, i) => <li key={i}>{d}</li>)}</ul>
      <label className="campo"><span>Nombre del nuevo docente</span><input name="nombre" maxLength={30} required /></label>
    </ConClaves>
  );
}

export function NuevaCoordinacion({ personas }: { personas: string[] }) {
  return (
    <ConClaves accion={crearCoordinacion} titulo="Coordinación" boton="Agregar coordinación">
      <ul className="simple">{personas.map((p, i) => <li key={i}>{p}</li>)}</ul>
      <label className="campo"><span>Nombre de quien coordina</span><input name="nombre" maxLength={30} required /></label>
    </ConClaves>
  );
}

export function ClavePerdida({ cuentas }: { cuentas: [string, string][] }) {
  return (
    <ConClaves accion={nuevaClave} titulo="Clave perdida" boton="Generar clave nueva">
      <label className="campo"><span>Cuenta</span>
        <select name="cuenta" required>{cuentas.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
      </label>
    </ConClaves>
  );
}

export function RolDoble({ activo }: { activo: boolean }) {
  const [r, enviar, enviando] = useActionState<ResultadoAviso, FormData>(cambiarTambienDocente, {});
  return (
    <form className="tarjeta fila-doble" action={enviar}>
      <div>
        <h3>Mi rol en la plataforma</h3>
        <p className="nota">{activo ? "Esta cuenta también puede entrar como Docente." : "Activa esta opción si también das clases."}</p>
      </div>
      <input type="hidden" name="activo" value={activo ? "no" : "si"} />
      <button className={activo ? "btn claro" : "btn"} disabled={enviando}>
        {enviando ? "Guardando…" : activo ? "Dejar de ser docente" : "También doy clases"}
      </button>
      {r.error && <p className="aviso aviso-completo" role="alert">{r.error}</p>}
    </form>
  );
}
