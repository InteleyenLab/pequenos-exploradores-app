import assert from "node:assert";
import { test } from "node:test";
import * as E from "../lib/motor.ts";
import type { Fraccion, SkillId } from "../lib/motor.ts";

const val = (f: Fraccion) => f.n / f.d;
const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;

// Comprueba cada respuesta por un camino distinto al del generador
const COMPROBAR: Partial<Record<SkillId, (d: Record<string, number | string>, x: number) => boolean>> = {
  N1: ({ op, a, b }, x) => (op === "x" ? x === Number(a) * Number(b) : x * Number(a) === Number(a) * Number(b)),
  N3: ({ a, b, c }, x) => x === Number(a) + Number(b) * Number(c),
  F2: ({ n, d, k }, x) => cerca(x / (Number(d) * Number(k)), Number(n) / Number(d)),
  F3: ({ a, b, d }, x) => cerca(x, Number(a) / Number(d) + Number(b) / Number(d)),
  F4: ({ a, b, c, d }, x) => cerca(x, Number(a) / Number(b) + Number(c) / Number(d)),
  F5a: ({ a, b, c, d }, x) => cerca(x, (Number(a) / Number(b)) * (Number(c) / Number(d))),
  F5b: ({ a, b, c, d }, x) => cerca(x * (Number(c) / Number(d)), Number(a) / Number(b)),
  S2a: ({ a, b }, x) => x === Number(a) + Number(b),
  S2b: ({ a, b }, x) => x + Number(b) === Number(a),
  S3: ({ a, b }, x) => x === Number(a) * Number(b),
  A2: ({ a, b, c }, x) => x * 7 === Number(a) * 7 + Number(b) * 7 - Number(c) * 7,
  A3: ({ k, n }, x) => Number(k) * (5 + Number(n)) === Number(k) * 5 + x,
  E2: ({ a, b, c }, x) => Number(a) * x + Number(b) === Number(c),
  E2n: ({ a, b, c }, x) => Number(a) * x + Number(b) === Number(c),
  E3: ({ a, b, c }, x) => Number(a) * x + Number(b) === Number(c),
  E4: ({ a, b, c, d }, x) => Number(a) * x + Number(b) === Number(c) * x + Number(d),
  E5: ({ d, b, c }, x) => cerca(x / Number(d) + Number(b), Number(c)),
  SUM1: ({ a, b }, x) => x - Number(b) === Number(a),
  RES1: ({ a, b }, x) => x + Number(b) === Number(a) && x > 0,
  SEC1: ({ paso }, x) => x > 3 * Number(paso),
  SUM2: ({ a, b }, x) => x - Number(b) === Number(a),
  RES2: ({ a, b }, x) => x + Number(b) === Number(a) && x > 0,
  VAL2: ({ a, b }, x) => Math.floor(x / 10) === Number(a) && x % 10 === Number(b),
  MUL3: ({ a, b }, x) => x / Number(b) === Number(a),
  VAL3: ({ a, b, c }, x) => String(x) === `${a}${b}${c}`,
  PER3: ({ a, b }, x) => x === Number(a) + Number(a) + Number(b) + Number(b),
  ARE4: ({ a, b }, x) => x / Number(a) === Number(b),
  TIE4: ({ h, m }, x) => (x - Number(m)) / 60 === Number(h),
  DEC5: ({ a, b }, x) => cerca(x, Number(a) / 10 + Number(b) / 10),
  PRO5: ({ a, b, c }, x) => 3 * x === Number(a) + Number(b) + Number(c),
  ANG5: ({ a, b }, x) => x + Number(a) + Number(b) === 180 && x > 0,
  POR6: ({ p, total }, x) => cerca(x * 100, Number(p) * Number(total)),
  PRP7: ({ b, u }, x) => x / Number(b) === Number(u),
  POT8: ({ b, e }, x) => cerca(Math.log(x) / Math.log(Number(b)), Number(e)),
  RAI8: ({ x: raiz }, x) => x === Number(raiz) && x > 0,
  PIT9: ({ a, b }, x) => x * x === Number(a) ** 2 + Number(b) ** 2,
  FUN9: ({ m, b, x: en }, x) => x - Number(b) === Number(m) * Number(en),
  SIS10: ({ s, r }, x) => x + x === Number(s) + Number(r),
  TRG10: (_, x) => x > 0 && x < 4,
  CUA11: ({ b, c, x: en }, x) => x === Number(en) * (Number(en) + Number(b)) + Number(c),
  PRB11: ({ a, b }, x) => cerca(x * (Number(a) + Number(b)), Number(a)),
  SUC11: ({ a, d, k }, x) => (x - Number(a)) / Number(d) === Number(k) - 1,
};

test("todas las respuestas son correctas y los errores no coinciden con ellas", () => {
  for (const skill of Object.keys(E.SKILLS) as SkillId[]) {
    if (!COMPROBAR[skill]) continue; // los temas nuevos se comprueban en temas-nuevos.test.ts
    for (let s = 1; s <= 2000; s++) {
      const it = E.crearItem(skill, s);
      assert.ok(COMPROBAR[skill]!(it.datos, val(it.respuesta)), `${skill} semilla ${s}: ${it.texto}`);
      for (const [v] of it.errores) assert.ok(!E.igual(v, it.respuesta));
      assert.ok(!/NaN|undefined|\+ -|− -/.test(it.texto), it.texto);
    }
  }
});

test("lee las formas de escribir una respuesta", () => {
  assert.deepStrictEqual(E.leer("3/4"), E.F(3, 4));
  assert.deepStrictEqual(E.leer("6/8"), E.F(3, 4));
  assert.deepStrictEqual(E.leer("0,75"), E.F(3, 4));
  assert.deepStrictEqual(E.leer("-1 1/2"), E.F(-3, 2));
  assert.deepStrictEqual(E.leer("x = −4"), E.F(-4));
  for (const mala of ["", "abc", "1/0", "2+2"]) assert.strictEqual(E.leer(mala), null, mala);
});

test("las dependencias existen y no forman ciclos", () => {
  const visitar = (s: SkillId, camino: SkillId[]) => {
    assert.ok(E.SKILLS[s], `falta ${s}`);
    assert.ok(!camino.includes(s), `ciclo ${[...camino, s]}`);
    E.SKILLS[s].req.forEach((r) => visitar(r, [...camino, s]));
  };
  (Object.keys(E.SKILLS) as SkillId[]).forEach((s) => visitar(s, []));
  Object.values(E.METAS).flat().forEach((s) => assert.ok(E.SKILLS[s]));
});

function correr(grado: number, sabe: (skill: SkillId) => boolean) {
  const estado = E.iniciar(grado, 42);
  while (!estado.terminado) {
    const it = E.actual(estado)!;
    E.responder(estado, sabe(it.skill) ? E.texto(it.respuesta) : null);
  }
  return estado;
}

test("quien sabe todo termina rápido y sin vacíos", () => {
  for (const g of Object.keys(E.METAS)) {
    const estado = correr(+g, () => true);
    assert.deepStrictEqual(E.resumen(estado).vacios, []);
    assert.strictEqual(estado.respuestas.length, 2 * E.METAS[+g].filter((s) => estado.estados[s] === "dominado").length);
  }
});

test("retrocede hasta la base y señala por dónde empezar", () => {
  const noSabe: SkillId[] = ["E4", "E3", "E2n", "S3", "S2b"];
  const r = E.resumen(correr(9, (s) => !noSabe.includes(s)));
  assert.deepStrictEqual(r.empezar, ["S2b"]);
});

test("quien no sabe nada no pasa del máximo de preguntas", () => {
  for (const g of Object.keys(E.METAS)) {
    const estado = correr(+g, () => false);
    assert.ok(estado.respuestas.length <= E.MAXIMO);
    assert.ok(E.resumen(estado).empezar.length > 0);
  }
});
