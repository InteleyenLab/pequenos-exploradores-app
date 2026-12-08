import assert from "node:assert";
import { test } from "node:test";
import { formatoDe } from "../lib/formatos.ts";
import { crearItem, igual, leer, SKILLS, type SkillId } from "../lib/motor.ts";

test("todo tema tiene una forma de responder y la correcta siempre está entre las opciones, sin repetidas", () => {
  for (const s of Object.keys(SKILLS) as SkillId[]) {
    for (let semilla = 1; semilla <= 200; semilla += 7) {
      const item = crearItem(s, semilla);
      for (let orden = 1; orden <= 8; orden++) {
        const f = formatoDe(item, orden);
        if (f.tipo === "opciones") {
          const valores = f.opciones.map((o) => leer(o));
          assert.strictEqual(f.opciones.length, 4, `${s}: ${f.opciones}`);
          assert.strictEqual(valores.filter((v) => igual(v, item.respuesta)).length, 1, `${s}: ${f.opciones}`);
          assert.strictEqual(new Set(f.opciones).size, 4, `${s}: ${f.opciones}`);
        }
        if (f.tipo === "recta") assert.ok(item.respuesta.n >= f.min && item.respuesta.n <= f.max, s);
      }
    }
  }
});

test("la respuesta correcta no queda siempre en el mismo puesto", () => {
  const puestos = new Set<number>();
  for (let semilla = 1; semilla <= 60; semilla++) {
    const item = crearItem("N3", semilla);
    const f = formatoDe(item, 1);
    if (f.tipo === "opciones") puestos.add(f.opciones.findIndex((o) => igual(leer(o), item.respuesta)));
  }
  assert.strictEqual(puestos.size, 4);
});
