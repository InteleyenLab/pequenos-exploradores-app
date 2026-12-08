"use client";

import type { RefObject } from "react";

// En celular se abre el teclado numérico; estos botones ponen lo que ese teclado no trae.
const TECLAS = [
  { texto: "−", pone: "-", nombre: "Signo menos" },
  { texto: "/", pone: "/", nombre: "Raya de fracción" },
  { texto: "espacio", pone: " ", nombre: "Espacio, para números mixtos" },
];

export function TeclasMate({
  inputRef,
  valor,
  cambiar,
  desactivado,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  valor: string;
  cambiar: (v: string) => void;
  desactivado?: boolean;
}) {
  function poner(c: string) {
    const caja = inputRef.current;
    const desde = caja?.selectionStart ?? valor.length;
    const hasta = caja?.selectionEnd ?? valor.length;
    cambiar(valor.slice(0, desde) + c + valor.slice(hasta));
    requestAnimationFrame(() => {
      caja?.focus({ preventScroll: true });
      caja?.setSelectionRange(desde + 1, desde + 1);
    });
  }
  return (
    <div className="teclas">
      {TECLAS.map((t) => (
        <button
          key={t.nombre}
          type="button"
          aria-label={t.nombre}
          disabled={desactivado}
          // sin esto el toque cierra el teclado del celular
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => poner(t.pone)}
        >
          {t.texto}
        </button>
      ))}
    </div>
  );
}
