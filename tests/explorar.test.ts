import assert from "node:assert/strict";
import test from "node:test";
import { CATALOGO, filtrar, incluyeGrado, proximos } from "../lib/explorar/catalogo.ts";
import { GRADOS } from "../lib/explorar/areas.ts";

const nada = { texto: "", grado: "", materia: "", tipo: "", precio: "" };

test("explorar: ids únicos y todo contenido dice qué se aprende", () => {
  assert.equal(new Set(CATALOGO.map((c) => c.id)).size, CATALOGO.length);
  assert.ok(CATALOGO.every((c) => c.aprendera.length > 0));
  assert.equal(GRADOS.length, 12);
});

test("explorar: el buscador no distingue tildes y los filtros se combinan", () => {
  assert.ok(filtrar(CATALOGO, { ...nada, texto: "diagnostico" }).some((c) => c.id === "diagnostico"));
  const r = filtrar(CATALOGO, { ...nada, grado: "6", tipo: "Lección" }).map((c) => c.id);
  assert.deepEqual(r.sort(), ["enteros-recta", "sumar-fracciones"]);
  assert.ok(filtrar(CATALOGO, { ...nada, grado: "0" }).every((c) => c.grados.length === 0 || c.grados.includes(0)));
});

test("explorar: lo que no está listo no tiene enlace, y los rangos del pensum se leen", () => {
  assert.ok(proximos.length > 0 && proximos.every((c) => !c.href));
  assert.ok(incluyeGrado("1°–3°", 2));
  assert.ok(!incluyeGrado("6°-9°", 5));
  assert.ok(incluyeGrado("4°", 4));
});
