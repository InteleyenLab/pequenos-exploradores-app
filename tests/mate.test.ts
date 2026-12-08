import assert from "node:assert";
import { test } from "node:test";
import { partirExpresion } from "../lib/mate.ts";
import { crearItem } from "../lib/motor.ts";

test("partirExpresion separa fracciones sin romper texto plano ni mixtos", () => {
  assert.deepStrictEqual(partirExpresion("1/2 + 1/3"), [
    { tipo: "fraccion", num: "1", den: "2", negativo: false },
    { tipo: "texto", valor: " + " },
    { tipo: "fraccion", num: "1", den: "3", negativo: false },
  ]);

  assert.deepStrictEqual(partirExpresion("Completa: 2/5 = ?/15"), [
    { tipo: "texto", valor: "Completa: " },
    { tipo: "fraccion", num: "2", den: "5", negativo: false },
    { tipo: "texto", valor: " = " },
    { tipo: "fraccion", num: "?", den: "15", negativo: false },
  ]);

  assert.deepStrictEqual(partirExpresion("x/4 + 3 = 7"), [
    { tipo: "fraccion", num: "x", den: "4", negativo: false },
    { tipo: "texto", valor: " + 3 = 7" },
  ]);

  assert.deepStrictEqual(partirExpresion("-3/4"), [
    { tipo: "fraccion", num: "3", den: "4", negativo: true },
  ]);

  assert.deepStrictEqual(partirExpresion("1 1/2"), [
    { tipo: "texto", valor: "1 " },
    { tipo: "fraccion", num: "1", den: "2", negativo: false },
  ]);

  assert.deepStrictEqual(partirExpresion("81 ÷ 9"), [
    { tipo: "texto", valor: "81 ÷ 9" },
  ]);

  for (const sem of [1, 42, 999, 12345]) {
    const it = crearItem("F4", sem);
    const fracs = partirExpresion(it.texto).filter((t) => t.tipo === "fraccion");
    assert.strictEqual(fracs.length, 2);
  }
});
