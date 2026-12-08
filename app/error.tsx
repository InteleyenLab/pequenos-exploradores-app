"use client";

import { useEffect } from "react";

export default function ErrorPantalla({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="entrada">
      <section className="tarjeta">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <h1>Algo salió mal</h1>
        <p>No pudimos cargar esta pantalla. Intenta de nuevo o vuelve al inicio.</p>
        <div className="acciones-fila">
          <button type="button" className="btn naranja" onClick={() => retry()}>Intentar de nuevo</button>
          <a className="btn claro" href="/inicio">Volver al inicio</a>
        </div>
      </section>
    </main>
  );
}
