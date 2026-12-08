import { test } from "node:test";
import assert from "node:assert/strict";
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
