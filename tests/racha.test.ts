import assert from "node:assert";
import { test } from "node:test";
import { calcularRacha } from "../lib/racha.ts";

test("calcularRacha cuenta días consecutivos en Colombia sin castigos y maneja cambios de mes", () => {
  assert.strictEqual(calcularRacha([], "2026-12-08"), 0);
  assert.strictEqual(calcularRacha(["2026-12-08"], "2026-12-08"), 1);
  assert.strictEqual(calcularRacha(["2026-12-08", "2026-12-08", "2026-12-07", "2026-12-06"], "2026-12-08"), 3);
  // Ayer mantiene la racha activa hoy aunque aún no haya practicado hoy
  assert.strictEqual(calcularRacha(["2026-12-07", "2026-12-06"], "2026-12-08"), 2);
  // Un día de descanso no la rompe
  assert.strictEqual(calcularRacha(["2026-12-06", "2026-12-05"], "2026-12-08"), 2);
  assert.strictEqual(calcularRacha(["2026-12-08", "2026-12-07", "2026-12-05"], "2026-12-08"), 3);
  // Dos días seguidos sin practicar, sí
  assert.strictEqual(calcularRacha(["2026-12-05", "2026-12-04"], "2026-12-08"), 0);
  // Solo un descanso por semana
  assert.strictEqual(calcularRacha(["2026-12-08", "2026-12-06", "2026-12-04"], "2026-12-08"), 2);
  // Cruce de fin de mes / febrero-marzo
  assert.strictEqual(calcularRacha(["2026-03-01", "2026-02-28"], "2026-03-01"), 2);
});
