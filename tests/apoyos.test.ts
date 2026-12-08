import assert from "node:assert";
import { test } from "node:test";
import { construirApoyo } from "../lib/apoyos.ts";
import { crearItem, SKILLS, type SkillId } from "../lib/motor.ts";

test("construirApoyo genera barras, rectas o balanzas según habilidad y oculta respuesta sin revelar", () => {
  const f4 = construirApoyo("F4", { a: 1, b: 2, c: 1, d: 3 }, { cortar: true, revelar: false });
  assert.deepStrictEqual(f4, {
    tipo: "barras_distinto",
    a: 1, b: 2, c: 1, d: 3, mcm: 6,
    cortar: true, revelar: false,
  });

  const s2aOculto = construirApoyo("S2a", { a: -5, b: 8 }, { revelar: false });
  assert.strictEqual(s2aOculto?.tipo, "recta");
  if (s2aOculto?.tipo === "recta") {
    assert.strictEqual(s2aOculto.mostrarDestino, false);
  }

  const s3Oculto = construirApoyo("S3", { a: -4, b: 3 }, { revelar: false });
  assert.strictEqual(s3Oculto?.tipo, "recta");
  if (s3Oculto?.tipo === "recta") {
    assert.strictEqual(s3Oculto.mostrarDestino, false);
  }

  for (const s of ["F2", "F3", "F4", "F5a", "F5b", "S2a", "S2b", "S3", "E2", "E2n", "E3", "E4", "E5"] as SkillId[]) {
    const it = crearItem(s, 42);
    const ap = construirApoyo(s, it.datos, { cortar: true, revelar: false });
    assert.ok(ap !== null, `Falta apoyo para ${s}`);
  }

  for (const s of ["N1", "N3", "A2", "A3"] as SkillId[]) {
    assert.ok(SKILLS[s]);
    assert.strictEqual(construirApoyo(s, {}), null);
  }
});
