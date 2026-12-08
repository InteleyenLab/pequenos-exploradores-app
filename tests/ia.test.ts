import assert from "node:assert";
import { test } from "node:test";
import { explicar, type Consulta } from "../lib/ia.ts";

const consulta: Consulta = { grado: 4, tema: "Fracciones", ejercicio: "1/2 + 1/4", respondio: "2/6", correcta: "3/4", pasos: [], base: [{ id: "F2", nombre: "Equivalentes" }] };
const contesta = (cuerpo: string, status = 200) => (async () => new Response(cuerpo, { status })) as typeof fetch;
const con = (contenido: unknown) => contesta(JSON.stringify({ choices: [{ message: { content: JSON.stringify(contenido) } }] }));

test("IA: sin clave no llama; con clave valida lo que vuelve", async () => {
  const antes = { a: process.env.DEEPSEEK_API_KEY, b: process.env.DEEP };
  delete process.env.DEEPSEEK_API_KEY;
  delete process.env.DEEP;
  try {
    assert.strictEqual(await explicar(consulta, (() => assert.fail("no debía llamar")) as typeof fetch), null);
    process.env.DEEPSEEK_API_KEY = "clave-de-prueba";
    assert.deepStrictEqual(await explicar(consulta, con({ explicacion: " Parte la pizza. ", falta: "F2" })), { explicacion: "Parte la pizza.", falta: "F2" });
    // Un tema inventado por la IA se descarta
    assert.strictEqual((await explicar(consulta, con({ explicacion: "x", falta: "CUA11" })))?.falta, null);
    for (const malo of [con({ explicacion: "" }), contesta("no es json"), contesta("{}", 401)]) {
      assert.strictEqual(await explicar(consulta, malo), null);
    }
  } finally {
    delete process.env.DEEPSEEK_API_KEY;
    if (antes.a) process.env.DEEPSEEK_API_KEY = antes.a;
    if (antes.b) process.env.DEEP = antes.b;
  }
});
