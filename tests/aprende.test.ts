import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cortesCalzan,
  EJERCICIOS_ECUACIONES,
  EJERCICIOS_ENTEROS,
  EJERCICIOS_FRACCIONES,
  estadoBalanza,
  evaluarEcuacion,
  evaluarEntero,
  evaluarFraccion,
  LECCIONES_GRATIS,
  leccionPorSlug,
  mcm,
} from "../lib/aprende.ts";

test("aprende: catálogo tiene 3 lecciones propias con 5 estaciones y sin copias", () => {
  assert.equal(LECCIONES_GRATIS.length, 3);
  const slugs = new Set(LECCIONES_GRATIS.map((l) => l.slug));
  assert.equal(slugs.size, 3);
  for (const l of LECCIONES_GRATIS) {
    assert.equal(l.estaciones.length, 5);
    assert.equal(leccionPorSlug(l.slug)?.titulo, l.titulo);
    const todo = `${l.titulo} ${l.subtitulo} ${l.resumen} ${l.paraQueSirve}`;
    assert.doesNotMatch(todo, /aprende\.org|pruebat|duolingo|medell/i);
  }
  assert.equal(leccionPorSlug("inventada"), undefined);
});

test("aprende fracciones: cortes, aciertos equivalentes y pistas diagnósticas", () => {
  assert.equal(cortesCalzan(4, 2, 3), false);
  assert.equal(cortesCalzan(6, 2, 3), true);
  assert.equal(mcm(3, 4), 12);

  const ej = EJERCICIOS_FRACCIONES[0]; // 1/2 + 1/4 = 3/4
  assert.equal(evaluarFraccion(ej, 0, 4, 0).valido, false);
  assert.equal(evaluarFraccion(ej, 3, 4, 0).acierto, true);
  assert.equal(evaluarFraccion(ej, 6, 8, 0).acierto, true);

  const errSuma = evaluarFraccion(ej, 2, 6, 0);
  assert.equal(errSuma.acierto, false);
  assert.match(errSuma.mensaje, /abajo/);

  const errNum = evaluarFraccion(ej, 2, 4, 0);
  assert.equal(errNum.acierto, false);
  assert.match(errNum.mensaje, /4/);

  const paso2 = evaluarFraccion(ej, 1, 5, 1);
  assert.equal(paso2.mostrarCorte, true);
  assert.equal(paso2.resuelto, false);

  const paso3 = evaluarFraccion(ej, 1, 5, 2);
  assert.equal(paso3.resuelto, true);
  assert.equal(paso3.acierto, false);
  assert.equal(paso3.mostrarCorte, true);
});

test("aprende enteros: positivos, negativos, cruces de 0 y detección de errores", () => {
  const ej0 = EJERCICIOS_ENTEROS[0]; // -3 + 7 = 4
  assert.equal(evaluarEntero(ej0, 1.5, 0).valido, false);
  assert.equal(evaluarEntero(ej0, 4, 0).acierto, true);
  assert.match(evaluarEntero(ej0, -4, 0).mensaje, /otro lado del 0/);
  assert.match(evaluarEntero(ej0, 10, 0).mensaje, /debajo de 0/);

  const ej1 = EJERCICIOS_ENTEROS[1]; // 2 - 6 = -4
  assert.equal(evaluarEntero(ej1, -4, 0).acierto, true);
  assert.equal(evaluarEntero(ej1, 0, 1).mostrarSaltos, true);
  assert.equal(evaluarEntero(ej1, 0, 2).resuelto, true);
  assert.equal(evaluarEntero(ej1, 0, 2).correcta, -4);
});

test("aprende ecuaciones: equilibrio de balanza, reparto entre cajas y pistas", () => {
  assert.equal(estadoBalanza(2, 3, 11, 4), "equilibrio");
  assert.equal(estadoBalanza(2, 2, 11, 4), "derecha");
  assert.equal(estadoBalanza(2, 3, 10, 4), "izquierda");

  const ej0 = EJERCICIOS_ECUACIONES[0]; // x + 4 = 11 -> 7
  assert.equal(evaluarEcuacion(ej0, 7, 0).acierto, true);
  assert.match(evaluarEcuacion(ej0, 15, 0).mensaje, /al revés/);

  const ej1 = EJERCICIOS_ECUACIONES[1]; // 2x + 1 = 9 -> 4
  assert.match(evaluarEcuacion(ej1, 8, 0).mensaje, /reparte/i);
  assert.equal(evaluarEcuacion(ej1, 4, 0).acierto, true);

  const ej2 = EJERCICIOS_ECUACIONES[2]; // 3x - 2 = 10 -> 4
  assert.equal(evaluarEcuacion(ej2, 4, 0).acierto, true);
  assert.equal(evaluarEcuacion(ej2, 2, 1).mostrarPaso, true);
  assert.equal(evaluarEcuacion(ej2, 2, 2).resuelto, true);
  assert.equal(evaluarEcuacion(ej2, 2, 2).correcta, 4);
});
