import assert from "node:assert";
import { test } from "node:test";
import { estadoDeTema, nivelDe, xpDePractica, type Hecha } from "../lib/juego.ts";

const p = (aciertos: number, dia: string, resueltos = 5): Hecha => ({ habilidad: "N3", total: 5, resueltos, aciertos, primeras: aciertos, levantadas: 0, dia });

test("los puntos nunca bajan por equivocarse y los niveles crecen parejos", () => {
  assert.strictEqual(xpDePractica(5, 5), 70);
  assert.strictEqual(xpDePractica(0, 5), 45);
  assert.deepStrictEqual(nivelDe(0), { nivel: 1, enNivel: 0, delNivel: 60 });
  assert.strictEqual(nivelDe(60).nivel, 2);
  assert.strictEqual(nivelDe(239).nivel, 2);
  assert.strictEqual(nivelDe(240).nivel, 3);
});

test("un tema queda dominado solo con buen resultado en dos días distintos", () => {
  assert.strictEqual(estadoDeTema([]), "nuevo");
  assert.strictEqual(estadoDeTema([p(1, "a", 2)]), "en curso");
  assert.strictEqual(estadoDeTema([p(3, "a")]), "practicado");
  assert.strictEqual(estadoDeTema([p(4, "a"), p(5, "a")]), "logrado");
  assert.strictEqual(estadoDeTema([p(4, "a"), p(5, "b")]), "dominado");
});
