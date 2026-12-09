import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ajustarMinutos,
  analizarFraccion,
  esDecimalExacto,
  evaluarMultiplicacion,
  explicarMultiplicacion,
  formatearFraccionTexto,
  formatearNumeroEs,
  formatearTiempo,
  generarTabla,
  HERRAMIENTAS_GRATIS,
  herramientaPorSlug,
  operarFracciones,
  restanteMs,
} from "../lib/herramientas.ts";

test("herramientas: catálogo tiene 3 herramientas públicas únicas", () => {
  assert.equal(HERRAMIENTAS_GRATIS.length, 3);
  const slugs = new Set(HERRAMIENTAS_GRATIS.map((h) => h.slug));
  assert.equal(slugs.size, 3);
  for (const h of HERRAMIENTAS_GRATIS) {
    assert.equal(herramientaPorSlug(h.slug)?.titulo, h.titulo);
  }
  assert.equal(herramientaPorSlug("otra"), undefined);
});

test("tablas: casos 0, cuadrados, propiedad conmutativa y pistas de práctica", () => {
  const t0 = generarTabla(0);
  assert.equal(t0.length, 13);
  assert.ok(t0.every((f) => f.producto === 0));
  assert.match(explicarMultiplicacion(0, 7), /por 0 es igual a 0/);
  assert.match(explicarMultiplicacion(6, 6), /cuadrado perfecto/);
  assert.match(explicarMultiplicacion(7, 4), /4 × 7 también es 28/);

  assert.equal(evaluarMultiplicacion(7, 4, 28).acierto, true);
  assert.match(evaluarMultiplicacion(7, 4, 21).mensaje, /faltó sumar 7/);
  assert.match(evaluarMultiplicacion(7, 4, 35).mensaje, /Te pasaste/);
  assert.match(evaluarMultiplicacion(7, 0, 7).mensaje, /por 0/);
  assert.equal(evaluarMultiplicacion(7, 4, 1.5).valido, false);
});

test("fracciones: exactitud con cero, negativos, denominadores negativos y mixtos", () => {
  assert.equal(analizarFraccion(3, 0).ok, false);
  assert.equal(esDecimalExacto(4), true);
  assert.equal(esDecimalExacto(8), true);
  assert.equal(esDecimalExacto(3), false);

  const ceroNeg = analizarFraccion(0, -5);
  assert.equal(ceroNeg.ok, true);
  if (ceroNeg.ok) {
    assert.equal(ceroNeg.enteroExacto, 0);
    assert.equal(ceroNeg.decimalTexto, "= 0");
    assert.ok(!ceroNeg.decimalTexto.includes("-0") && !ceroNeg.decimalTexto.includes("−0"));
  }

  const denNeg = analizarFraccion(3, -4);
  assert.equal(denNeg.ok, true);
  if (denNeg.ok) {
    assert.equal(denNeg.numReducido, -3);
    assert.equal(denNeg.denReducido, 4);
    assert.equal(denNeg.decimalExacto, true);
    assert.equal(denNeg.decimalTexto, "= −0,75");
  }

  const dobleNeg = analizarFraccion(-6, -3);
  assert.equal(dobleNeg.ok, true);
  if (dobleNeg.ok) {
    assert.equal(dobleNeg.enteroExacto, 2);
    assert.equal(dobleNeg.numReducido, 2);
    assert.equal(dobleNeg.denReducido, 1);
  }

  const impropiaNeg = analizarFraccion(-7, 4);
  assert.equal(impropiaNeg.ok, true);
  if (impropiaNeg.ok) {
    assert.equal(impropiaNeg.tipo, "impropia");
    assert.equal(impropiaNeg.mixto?.negativo, true);
    assert.equal(impropiaNeg.mixto?.explicacion, "equivale a −(1 + 3/4)");
    assert.equal(impropiaNeg.decimalTexto, "= −1,75");
  }

  const periodica = analizarFraccion(1, 3);
  assert.equal(periodica.ok, true);
  if (periodica.ok) {
    assert.equal(periodica.decimalExacto, false);
    assert.equal(periodica.decimalTexto, "≈ 0,333");
  }

  assert.equal(formatearNumeroEs(-0), "0");
  assert.equal(formatearFraccionTexto(-7, 4), "−7/4");
});

test("operarFracciones: negativos, cero, división entre 0 y comparación con denominador negativo", () => {
  const restaNeg = operarFracciones(1, 2, -1, 4, "restar");
  assert.equal(restaNeg.ok, true);
  if (restaNeg.ok && restaNeg.op !== "comparar") {
    assert.equal(restaNeg.resultado.numReducido, 3);
    assert.equal(restaNeg.resultado.denReducido, 4);
    assert.equal(restaNeg.resumen, "1/2 − (−1/4) = 3/4");
  }

  const sumaCero = operarFracciones(-2, 3, 2, 3, "sumar");
  assert.equal(sumaCero.ok, true);
  if (sumaCero.ok && sumaCero.op !== "comparar") {
    assert.equal(sumaCero.resultado.enteroExacto, 0);
    assert.equal(sumaCero.resumen, "−2/3 + 2/3 = 0");
  }

  const multNeg = operarFracciones(-3, 4, -2, 3, "multiplicar");
  assert.equal(multNeg.ok, true);
  if (multNeg.ok && multNeg.op !== "comparar") {
    assert.equal(multNeg.resultado.numReducido, 1);
    assert.equal(multNeg.resultado.denReducido, 2);
  }

  const divNeg = operarFracciones(-1, 2, 1, 4, "dividir");
  assert.equal(divNeg.ok, true);
  if (divNeg.ok && divNeg.op !== "comparar") {
    assert.equal(divNeg.resultado.enteroExacto, -2);
  }

  assert.equal(operarFracciones(1, 2, 0, 5, "dividir").ok, false);
  assert.equal(operarFracciones(1, 0, 1, 2, "sumar").ok, false);

  // Con denominador negativo: 1/-2 (= -1/2) < 1/3 (no se debe invertir la desigualdad)
  const cmp = operarFracciones(1, -2, 1, 3, "comparar");
  assert.equal(cmp.ok, true);
  if (cmp.ok && cmp.op === "comparar") {
    assert.equal(cmp.simbolo, "<");
    assert.equal(cmp.resumen, "−1/2 < 1/3");
  }

  for (const r of [restaNeg, sumaCero, multNeg, divNeg, cmp]) {
    const todo = JSON.stringify(r);
    assert.ok(!todo.includes("+-") && !todo.includes("--") && !todo.includes("NaN") && !todo.includes("Infinity"));
    assert.ok(!todo.includes("-0") && !todo.includes("−0,") && !todo.includes('"−0"'));
  }
});

test("cronómetro: formato seguro, límites de minutos y tiempo restante", () => {
  assert.equal(formatearTiempo(-500), "00:00");
  assert.equal(formatearTiempo(0, { redondearArriba: true }), "00:00");
  assert.equal(formatearTiempo(100, { redondearArriba: true }), "00:01");
  assert.equal(formatearTiempo(300_000, { redondearArriba: true }), "05:00");
  assert.equal(formatearTiempo(62_340, { conDecimas: true }), "01:02.3");

  assert.equal(ajustarMinutos(1, -5), 1);
  assert.equal(ajustarMinutos(90, 5), 90);
  assert.equal(ajustarMinutos(25, 5), 30);
  assert.equal(restanteMs(10_000, 12_000), 0);
  assert.equal(restanteMs(15_000, 12_000), 3_000);
});
