"use client";

export function BotonImprimir() {
  return (
    <button type="button" className="btn claro no-imprimir" onClick={() => window.print()}>
      Imprimir ficha
    </button>
  );
}
