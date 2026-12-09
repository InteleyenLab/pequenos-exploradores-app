import assert from "node:assert";
import { test } from "node:test";
import { armarMapa, baseDe, listosParaAprender, nivelPorHilo, PREREQUISITOS, rutaHacia, siguientePaso } from "../lib/grafo.ts";
import { GRADO_DE, SKILLS, type SkillId } from "../lib/motor.ts";

const todos = Object.keys(SKILLS) as SkillId[];

test("el grafo cubre todos los temas, sin ciclos ni saltos hacia grados superiores", () => {
  assert.deepStrictEqual(Object.keys(PREREQUISITOS).sort(), [...todos].sort());
  for (const s of todos) {
    assert.ok(!baseDe(s).includes(s), `ciclo en ${s}`);
    for (const r of PREREQUISITOS[s]) assert.ok(GRADO_DE[r] <= GRADO_DE[s], `${s} pide ${r}, de un grado mayor`);
  }
  // Solo los dos puntos de partida no necesitan nada: ningún tema queda suelto
  // Los puntos de partida son pocos y de 1° a 3°; ningún otro tema queda suelto
  const sueltos = todos.filter((s) => !PREREQUISITOS[s].length);
  assert.ok(sueltos.includes("SEC1") && sueltos.includes("SUM1"));
  for (const s of sueltos) assert.ok(GRADO_DE[s] <= 3, `${s} no pide nada y es de ${GRADO_DE[s]}°`);
});

test("baja un escalón a la vez hasta encontrar dónde falla", () => {
  // Sabe poco de la ecuación de dos pasos: primero se comprueba lo inmediatamente anterior
  assert.strictEqual(siguientePaso("E3", {}), "E2n");
  assert.strictEqual(siguientePaso("E3", { E2n: "no" }), "E2");
  assert.strictEqual(siguientePaso("E3", { E2n: "no", E2: "si", S3: "no", S2b: "no" }), "S2a");
  // Con toda la base sabida, se practica el tema mismo
  assert.strictEqual(siguientePaso("E3", { E2n: "si", N3: "si" }), "E3");
  assert.strictEqual(siguientePaso("SUM1", {}), "SUM1");
});

test("la práctica pesa más que el diagnóstico y lo sabido arrastra su base", () => {
  const mapa = armarMapa({ F4: "vacio", S2a: "dominado" }, [
    { habilidad: "F4", total: 5, aciertos: 5 },
    { habilidad: "S2a", total: 5, aciertos: 2 },
  ]);
  assert.strictEqual(mapa.F4, "si");
  assert.strictEqual(mapa.S2a, "no");
  assert.strictEqual(mapa.N1, "si");
  assert.deepStrictEqual(rutaHacia("F4", mapa), ["F4"]);
  assert.strictEqual(rutaHacia("E3", mapa).at(-1), "E3");
  assert.ok(rutaHacia("E3", mapa).indexOf("S2a") < rutaHacia("E3", mapa).indexOf("S3"));
});

test("nivel por pensamiento y temas listos para aprender", () => {
  const mapa = armarMapa({ N1: "dominado", F2: "vacio" }, []);
  const numerico = nivelPorHilo(mapa, GRADO_DE).find((h) => h.hilo === "numerico")!;
  assert.strictEqual(numerico.hasta, 4);
  assert.deepStrictEqual(numerico.porReforzar, ["F2"]);
  const listos = listosParaAprender(mapa, GRADO_DE, 5);
  assert.ok(listos.includes("F2") && listos.includes("F3") && !listos.includes("F4"));
});
