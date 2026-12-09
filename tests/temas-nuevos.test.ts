import assert from "node:assert";
import { test } from "node:test";
import { etapaDe, ETAPAS } from "../lib/metodologia.ts";
import * as E from "../lib/motor.ts";
import { MAPA_NUEVOS, NUEVOS } from "../lib/temas.ts";
import { COMPROBAR_MEDIA } from "./comprobar-media.ts";
import { COMPROBAR_AVANZADA } from "./comprobar-avanzada.ts";
import type { Fraccion, SkillId } from "../lib/motor.ts";

const val = (f: Fraccion) => f.n / f.d;
const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;
type D = Record<string, number | string>;
const m = (d: D, k: string) => Number(d[k]);

// Cada respuesta se comprueba por un camino distinto al del generador
const COMPROBAR: Record<string, (d: D, x: number) => boolean> = {
  ...COMPROBAR_MEDIA,
  ...COMPROBAR_AVANZADA,
  CON1: (d, x) => (d.tipo === "despues" ? x === m(d, "n") + 1 : x === m(d, "n") - 1),
  FIG1: (d, x) => x === ({ triángulo: 3, cuadrado: 4, rectángulo: 4, pentágono: 5, hexágono: 6 } as Record<string, number>)[String(d.figura)],
  POS1: (d, x) => x + m(d, "k") === m(d, "total") + 1,
  CAL1: (d, x) => (d.tipo === "d" ? x / 7 === m(d, "k") : x / 12 === m(d, "k")),
  CMP1: (d, x) => x + Math.min(m(d, "a"), m(d, "b")) === Math.max(m(d, "a"), m(d, "b")),
  CLA1: (d, x) => x - m(d, "v") - m(d, "a") === m(d, "r"),
  PIC1: (d, x) => x / m(d, "valor") === m(d, "dibujos"),
  MUL2: (d, x) => x / m(d, "b") === m(d, "a"),
  MIT2: (d, x) => (d.tipo === "mitad" ? x * 2 === m(d, "total") : x * 4 === m(d, "total")),
  LAD2: (d, x) => x / m(d, "p") === m(d, "k"),
  REL2: (d, x) => x >= 1 && x <= 12 && (x - m(d, "h") + 12) % 12 === m(d, "k") % 12,
  MED2: (d, x) => x / 100 === m(d, "m"),
  DIN2: (d, x) => x + m(d, "gasto") === m(d, "billete"),
  TAB2: (d, x) => x + m(d, "b") === m(d, "a"),
  DIV3: (d, x) => x * m(d, "b") === m(d, "total"),
  FRA3: (d, x) => x + m(d, "n") === m(d, "d"),
  PRO3: (d, x) => x - m(d, "b") + m(d, "c") === m(d, "a"),
  ANR3: (d, x) => x / 4 === m(d, "k"),
  GKL3: (d, x) => x / 1000 === m(d, "k"),
  LEE3: (d, x) => x - m(d, "b") - m(d, "c") === m(d, "a"),
  POS3: (d, x) => x - 1 === m(d, "az"),
  DEC4: (d, x) => x === m(d, "a") * 10 + m(d, "b"),
  MIL4: (d, x) => x === m(d, "a") * 1e6 + m(d, "b") * 1e3,
  MUD4: (d, x) => x === Math.floor(m(d, "top") / m(d, "k")),
  TRI4: (d, x) => (d.tipo === "e" ? x === 3 * m(d, "a") : x === m(d, "a") + m(d, "a") + m(d, "b")),
  BAR4: (d, x) => m(d, "a") + x === m(d, "b"),
  MOD4: (d, x) => {
    const c = new Map<number, number>();
    for (const v of String(d.lista).split(",").map(Number)) c.set(v, (c.get(v) ?? 0) + 1);
    const max = Math.max(...c.values());
    return [...c].filter(([, k]) => k === max).length === 1 && c.get(x) === max;
  },
  DRM5: (d, x) => (d.tipo === "r" ? cerca(x, (m(d, "x") - m(d, "y")) / 10) : cerca(x, (m(d, "x") * m(d, "k")) / 10)),
  FCA5: (d, x) => cerca(x, (m(d, "total") / m(d, "d")) * m(d, "n")),
  POC5: (d, x) => cerca(x * 100, m(d, "total") * m(d, "p")),
  ATP5: (d, x) => (d.tipo === "t" ? x * 2 === m(d, "b") * m(d, "h") : x === m(d, "b") * m(d, "h")),
  VOL5: (d, x) => x === m(d, "l") * m(d, "a") * m(d, "h"),
  CNV5: (d, x) => x / m(d, "k") === m(d, "f"),
  CIR5: (d, x) => x * m(d, "d") === m(d, "total"),
  DAD5: (d, x) => cerca(x * 6, 6 - m(d, "k")),
};

const nuevosHechos = () => NUEVOS.filter((s) => Object.hasOwn(E.SKILLS, s)) as SkillId[];

test("los temas nuevos: cada respuesta es correcta y los errores típicos no la igualan", () => {
  for (const skill of nuevosHechos()) {
    assert.ok(COMPROBAR[skill], `${skill} no tiene comprobación`);
    for (let s = 1; s <= 2000; s++) {
      const it = E.crearItem(skill, s);
      assert.ok(COMPROBAR[skill](it.datos, val(it.respuesta)), `${skill} semilla ${s}: ${it.texto}`);
      for (const [v] of it.errores) assert.ok(!E.igual(v, it.respuesta), `${skill} semilla ${s}: un error típico es la respuesta`);
      assert.ok(!/NaN|undefined|\+ -|− -/.test(it.texto), it.texto);
    }
  }
});

test("cada tema nuevo trae explicación, pista y tres pasos", async () => {
  const { EXTRAS } = await import("../lib/habilidades.ts");
  for (const skill of nuevosHechos()) {
    const x = (EXTRAS as Record<string, import("../lib/habilidades.ts").Extra>)[skill];
    const it = E.crearItem(skill, 7);
    assert.ok(x.explicacion.length > 20 && x.pista.length > 10 && x.ensenar.length > 10, skill);
    assert.strictEqual(x.pasos(it.datos, "0").length, 3, skill);
  }
});

test("el mapa de temas nuevos: grado coherente y requisitos que existen", () => {
  const existentes = new Set<string>([...Object.keys(E.GRADO_DE), ...NUEVOS]);
  for (const s of NUEVOS) {
    const [grado, , req] = MAPA_NUEVOS[s];
    assert.ok(grado >= 1 && grado <= 11);
    for (const r of req) {
      assert.ok(existentes.has(r), `${s} pide ${r}, que no existe`);
      const gr = Object.hasOwn(MAPA_NUEVOS, r) ? MAPA_NUEVOS[r as keyof typeof MAPA_NUEVOS][0] : E.GRADO_DE[r as SkillId];
      assert.ok(gr <= grado, `${s} pide ${r}, de un grado mayor`);
    }
  }
});

test("cada etapa tiene su metodología", () => {
  assert.deepStrictEqual([1, 3, 4, 5, 6, 9, 10, 11].map((g) => etapaDe(g).id), ["inicial", "inicial", "primaria", "primaria", "media", "media", "avanzada", "avanzada"]);
  assert.strictEqual(Object.keys(ETAPAS).length, 4);
});

import { avanceDeNivel, nivelesLiberados, rutaDeCero, temasDelCurso, PREREQUISITOS } from "../lib/grafo.ts";
import type { Mapa } from "../lib/grafo.ts";

test("la ruta de cero va por grados y cada tema llega después de lo que necesita", () => {
  const ruta = rutaDeCero(E.GRADO_DE);
  assert.strictEqual(ruta.length, 142);
  const pos = new Map(ruta.map((s, i) => [s, i]));
  for (const s of ruta) for (const r of PREREQUISITOS[s]) assert.ok(pos.get(r)! < pos.get(s)!, `${s} va antes que ${r}`);
  for (let g = 1; g <= 11; g++) assert.ok(temasDelCurso(g, E.GRADO_DE).length >= 5, `el grado ${g} tiene pocos temas`);
});

test("los niveles se liberan por competencia", () => {
  const vacio: Mapa = {};
  assert.strictEqual(nivelesLiberados(vacio, E.GRADO_DE, 6).actual, 1);
  const hasta3: Mapa = {};
  for (const g of [1, 2, 3]) for (const s of temasDelCurso(g, E.GRADO_DE)) hasta3[s] = "si";
  const n = nivelesLiberados(hasta3, E.GRADO_DE, 6);
  assert.strictEqual(n.actual, 4);
  assert.deepStrictEqual(n.liberados, [1, 2, 3, 4]);
  assert.strictEqual(n.porCurso, 6);
  assert.ok(avanceDeNivel(hasta3, 2, E.GRADO_DE).superado);
});

test("cada grado tiene diagnóstico y su largo depende de la etapa", () => {
  for (let g = 1; g <= 11; g++) assert.ok(E.tieneDiagnostico(g));
  assert.ok(E.maximoDe(1) < E.maximoDe(5) && E.maximoDe(5) < E.maximoDe(8) && E.maximoDe(8) < E.maximoDe(11));
  for (let g = 1; g <= 11; g++) assert.ok(E.METAS[g].length * 2 <= E.maximoDe(g) + 4, `el diagnóstico de ${g}° no cabe`);
});

import { siguienteDelCurso, type Tema } from "../lib/practica.ts";

test("siguiente tema del curso: sigue el orden, salta lo dominado y vuelve atrás si hace falta", () => {
  const t = (skill: string, estado: Tema["estado"]): Tema => ({ skill: skill as SkillId, nombre: skill, grado: 4, estado, porReforzar: false });
  const temas = [t("A", "dominado"), t("B", "nuevo"), t("C", "logrado"), t("D", "nuevo"), t("E", "practicado")];
  assert.strictEqual(siguienteDelCurso(temas, "B" as SkillId)?.skill, "D");
  assert.strictEqual(siguienteDelCurso(temas, "E" as SkillId)?.skill, "B", "después del último vuelve a lo que falta");
  assert.strictEqual(siguienteDelCurso([t("A", "dominado"), t("B", "nuevo")], "B" as SkillId), null);
});

test("el largo de las prácticas depende de la etapa", () => {
  assert.deepStrictEqual([1, 4, 6, 10].map((g) => etapaDe(g).retosPorPractica), [5, 6, 8, 10]);
  assert.strictEqual(ETAPAS.inicial.retosPorPractica, 5);
});

test("el diagnóstico de cada grado cabe en su largo y cubre su curso", () => {
  for (let g = 1; g <= 11; g++) {
    const metas = E.METAS[g];
    assert.ok(metas.some((s) => E.GRADO_DE[s] === g), `el diagnóstico de ${g}° no toca temas de su propio grado`);
    assert.ok(metas.length * 2 <= E.maximoDe(g) + 4);
  }
});

test("quien domina temas de niveles posteriores ya superó los anteriores", () => {
  const tema = (g: number) => Object.keys(E.GRADO_DE).filter((s) => E.GRADO_DE[s as E.SkillId] === g).slice(0, 2) as E.SkillId[];
  const mapa: Record<string, "si"> = {};
  for (const s of tema(5)) mapa[s] = "si";
  assert.ok(avanceDeNivel(mapa, 4, E.GRADO_DE).superado, "con 2 temas de 5° se supera 4°");
  assert.ok(!avanceDeNivel(mapa, 5, E.GRADO_DE).superado, "5° no se supera por tener solo 2 temas propios");
  const uno: Record<string, "si"> = { [tema(5)[0]]: "si" };
  assert.ok(!avanceDeNivel(uno, 4, E.GRADO_DE).superado, "con 1 solo tema no basta");
});
