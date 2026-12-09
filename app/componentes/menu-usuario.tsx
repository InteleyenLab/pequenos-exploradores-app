"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { latidoPresencia, cerrarSesion } from "../acciones.ts";

export type EnlaceMenu = { href: string; texto: string };

// Menú de la persona que usa la plataforma: nombre, estado de conexión y configuración. Sirve para todos los roles.
export function MenuUsuario({ nombre, rol, enlaces }: { nombre: string; rol: string; enlaces: EnlaceMenu[] }) {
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
          {enlaces.map((e) => <Link key={e.href} role="menuitem" href={e.href} onClick={() => setAbierto(false)}>{e.texto}</Link>)}
          <button type="button" role="menuitem" className="menu-salir" onClick={salir}>Salir</button>
        </div>
      )}
    </div>
  );
}
