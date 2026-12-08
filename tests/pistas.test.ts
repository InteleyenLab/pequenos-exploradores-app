import assert from "node:assert";
import { test } from "node:test";
import { crearItem, mostrar, SKILLS, type SkillId } from "../lib/motor.ts";
import { pistaDeError, solucionPasoAPaso } from "../lib/pistas.ts";

test("cada habilidad genera pista sin filtrar solución y pasos que llegan al resultado", () => {
  for (const s of Object.keys(SKILLS) as SkillId[]) {
    const it = crearItem(s, 77);
    const resp = mostrar(s, it.respuesta);
    const pista = pistaDeError(s, it.datos, it.errores[0]?.[1] ?? null);
    assert.ok(pista.trim().length > 15, `Pista corta en ${s}`);

    const pasos = solucionPasoAPaso(s, it.datos, it.respuesta);
    assert.ok(pasos.length >= 2, `Faltan pasos en ${s}`);
    assert.ok(pasos.some((p) => p.includes(resp)), `Los pasos de ${s} no terminan con ${resp}`);
  }
});
