"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COLORES } from "../../lib/reglas.ts";
import { cerrarSesion, elegirColor, latidoPresencia } from "../acciones.ts";
import { ponerSonido, sonar, sonidoActivo } from "./sonidos.tsx";

export type EnlaceMenu = { href: string; texto: string };
export type VistaMenu = EnlaceMenu & { activa: boolean };
// Solo para estudiantes: su color y el sonido del juego
export type Ajustes = { color: string | null };

// Menú de la persona que usa la plataforma: nombre, estado de conexión y configuración. Sirve para todos los roles.
export function MenuUsuario({ nombre, rol, enlaces, ajustes, vistas }: { nombre: string; rol: string; enlaces: EnlaceMenu[]; ajustes?: Ajustes; vistas?: VistaMenu[] }) {
  const [sonido, setSonido] = useState(true);
  useEffect(() => setSonido(sonidoActivo()), []);
  const [abierto, setAbierto] = useState(false);
  const [enLinea, setEnLinea] = useState(true);
  const caja = useRef<HTMLDivElement>(null);

  // Avisa que sigue conectado: al abrir la pantalla y cada minuto mientras se ve
  useEffect(() => {
    const avisar = () => {
      if (document.visibilityState === "visible") latidoPresencia().then(() => setEnLinea(true)).catch(() => setEnLinea(false));
    };
    avisar();
    const t = setInterval(avisar, 60_000);
    document.addEventListener("visibilitychange", avisar);
    const conexion = () => setEnLinea(navigator.onLine);
    window.addEventListener("online", conexion);
    window.addEventListener("offline", conexion);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", avisar);
      window.removeEventListener("online", conexion);
      window.removeEventListener("offline", conexion);
    };
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("mousedown", fuera); document.removeEventListener("keydown", tecla); };
  }, [abierto]);

  async function salir() {
    await cerrarSesion().catch(() => {});
    await fetch("/api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    window.location.assign("/entrar");
  }

  return (
    <div className="menu-usuario" ref={caja}>
      <button type="button" className="menu-usuario-boton" aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <span className="menu-avatar" aria-hidden="true">{nombre.trim().charAt(0).toUpperCase()}<i className={enLinea ? "en-linea" : "sin-linea"} /></span>
        <span className="menu-nombre">{nombre}</span>
        <span className="menu-flecha" aria-hidden="true">▾</span>
      </button>
      {abierto && (
        <div className="menu-usuario-panel" role="menu">
          <div className="menu-cabecera">
            <strong>{nombre}</strong>
            <span>{rol}</span>
            <span className={enLinea ? "estado en-linea" : "estado sin-linea"}>{enLinea ? "Conectado" : "Sin conexión"}</span>
          </div>
          {vistas && (
            <div className="menu-vistas" role="group" aria-label="Cambiar vista">
              <p>Ver como</p>
              {vistas.map((v) => (
                <Link key={v.href} role="menuitemradio" aria-checked={v.activa} aria-current={v.activa ? "page" : undefined} href={v.href} onClick={() => setAbierto(false)}>
                  <span className="menu-radio" aria-hidden="true" />{v.texto}
                </Link>
              ))}
            </div>
          )}
          {enlaces.map((e) => <Link key={e.href} role="menuitem" href={e.href} onClick={() => setAbierto(false)}>{e.texto}</Link>)}
          {ajustes && (
            <div className="menu-ajustes">
              <form action={elegirColor}>
                <p>Mi color</p>
                <div className="menu-colores">
                  {Object.entries(COLORES).map(([id, texto]) => (
                    <button key={id} name="color" value={id} className={`muestra ${id}`} aria-pressed={ajustes.color === id} aria-label={texto} title={texto} onClick={() => sonar("pieza")} />
                  ))}
                </div>
                <button name="color" value="" className="menu-color-original">Volver al color de siempre</button>
              </form>
              <button type="button" className="menu-sonido" aria-pressed={sonido} onClick={() => { ponerSonido(!sonido); setSonido(!sonido); }}>
                <span aria-hidden="true">{sonido ? "🔊" : "🔇"}</span> Sonido: {sonido ? "activado" : "apagado"}
              </button>
            </div>
          )}
          <button type="button" role="menuitem" className="menu-salir" onClick={salir}>Salir</button>
        </div>
      )}
    </div>
  );
}
