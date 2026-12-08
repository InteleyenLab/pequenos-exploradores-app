import assert from "node:assert";
import { test } from "node:test";
import { mensajeConsulta, mensajePlan, urlWhatsApp } from "../lib/whatsapp.ts";

test("urlWhatsApp arma enlaces wa.me codificados y sin guardar datos", () => {
  const uConsulta = urlWhatsApp(mensajeConsulta("6° a 9° de bachillerato", "Matemáticas"));
  assert.ok(uConsulta.startsWith("https://wa.me/573007856514?text="));
  assert.strictEqual(
    decodeURIComponent(uConsulta.split("?text=")[1]),
    "Hola, quiero información sobre clases de refuerzo. Grado: 6° a 9° de bachillerato. Materia: Matemáticas.",
  );

  const uPlan = urlWhatsApp(mensajePlan("Intermedio"));
  assert.strictEqual(
    decodeURIComponent(uPlan.split("?text=")[1]),
    "Hola, quiero información sobre el plan Intermedio.",
  );
});
