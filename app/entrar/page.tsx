"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function Entrar() {
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [ver, setVer] = useState(false);

  // Pasa por /api/auth para que aplique el límite de intentos
  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEnviando(true);
    setAviso("");
    const r = await fetch("/api/auth/sign-in/username", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: String(f.get("usuario")).trim(), password: String(f.get("clave")) }),
    }).catch(() => null);
    if (r?.ok) return window.location.assign("/inicio");
    setEnviando(false);
    setAviso(r?.status === 429 ? "Demasiados intentos. Espera un momento." : r ? "Usuario o clave incorrectos." : "No hay conexión.");
  }

  return (
    <main className="entrada">
      <form className="tarjeta" method="post" onSubmit={entrar}>
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <h1>Entrar</h1>
        <label className="campo">
          <span>Usuario</span>
          <input name="usuario" autoComplete="username" autoCapitalize="none" required />
        </label>
        <label className="campo">
          <span>Clave</span>
          <input name="clave" type={ver ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" required />
        </label>
        <label className="casilla"><input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} />Mostrar la clave</label>
        <p className="aviso" role="alert">{aviso}</p>
        <button className="btn naranja" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
        <p className="nota">Si no tienes cuenta o perdiste la clave, escríbele a la escuela.</p>
        <Link className="enlace" href="/">← Volver a la página de la escuela</Link>
      </form>
    </main>
  );
}
