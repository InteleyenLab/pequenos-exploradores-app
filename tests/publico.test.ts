import { test } from "node:test";
import assert from "node:assert/strict";
import { COOKIES, DATOS_MENORES, PRIVACIDAD, TERMINOS, VERSION_LEGAL, type Documento } from "../lib/legal.ts";
import { datosEstructurados, llmsTxt, markdownInicio, responderMCP, tarjetaMCP } from "../lib/publico.ts";
import { pesos, precioDe } from "../lib/reglas.ts";

const base = "https://ejemplo.test";

test("lo público: precios al día, enlaces completos y nada inventado", () => {
  assert.ok(markdownInicio(base).includes(pesos(precioDe("Guía Virtual"))));
  assert.ok(llmsTxt(base).includes(`${base}/planes`));
  assert.equal(tarjetaMCP(base).endpoint, `${base}/mcp`);
  const datos = JSON.stringify(datosEstructurados(base));
  assert.ok(datos.includes("EducationalOrganization"));
  assert.ok(!/medell/i.test(datos + markdownInicio(base)));
});

test("MCP: se presenta, lista herramientas, responde y rechaza lo desconocido", () => {
  const pedir = (method: string, params?: object) => responderMCP({ jsonrpc: "2.0", id: 1, method, params }, base) as any;
  assert.ok(pedir("initialize").result.serverInfo.name);
  assert.equal(pedir("tools/list").result.tools.length, 2);
  assert.match(pedir("tools/call", { name: "planes_y_precios" }).result.content[0].text, /Explorador/);
  assert.equal(pedir("tools/call", { name: "borrar" }).error.code, -32602);
  assert.equal(pedir("otra/cosa").error.code, -32601);
  assert.equal(responderMCP({ jsonrpc: "2.0", method: "notifications/initialized" }, base), null);
});

const textoPlano = (doc: Documento) =>
  [doc.titulo, ...doc.secciones.flatMap(([t, bs]) => [t, ...bs.flatMap((b) => (Array.isArray(b) ? b : [b]))])].join("\n");

test("textos legales: aprobados, sin borrador y sin corchetes pendientes", () => {
  assert.doesNotMatch(VERSION_LEGAL, /borrador/i);
  assert.match(VERSION_LEGAL, /2027/);

  const terminos = textoPlano(TERMINOS);
  const privacidad = textoPlano(PRIVACIDAD);
  const cookies = textoPlano(COOKIES);
  const menores = textoPlano(DATOS_MENORES);

  for (const texto of [terminos, privacidad, cookies]) {
    assert.doesNotMatch(texto, /borrador/i);
    assert.ok(!texto.includes("[") && !texto.includes("]"), "no deben quedar corchetes pendientes");
  }

  // La web identifica a la responsable sin publicar la cédula ni la dirección completas
  for (const texto of [terminos, privacidad, menores]) {
    assert.ok(texto.includes("Ana Cristina Castillo Díaz"));
    assert.ok(texto.includes("terminada en"));
    assert.doesNotMatch(texto, /\d{1,3}(\.\d{3}){2,}|\b\d{7,10}\b|Mz\./);
  }

  assert.ok(terminos.includes("Explorador en Familia"));
  assert.ok(terminos.includes("No se cobra IVA"));
  assert.ok(terminos.includes("30 días"));
  assert.ok(terminos.includes("profesores o tutores aliados externos"));
  assert.ok(terminos.includes("u otras materias"));
  assert.ok(terminos.includes("lengua, biología u otras materias"));
  assert.ok(terminos.includes("Se confirma con la dirección si se quiere continuar mes a mes"));

  assert.ok(privacidad.includes("1 de enero de 2027"));
  assert.ok(privacidad.includes("12 meses"));
  assert.ok(privacidad.includes("Google Meet o Zoom"));

  assert.doesNotMatch(menores, /borrador/i);
  assert.ok(menores.includes("[nombre del acudiente]"));
});
