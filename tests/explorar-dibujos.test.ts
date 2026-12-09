import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CATALOGO } from "../lib/explorar/catalogo.ts";

test("explorar: cada tarjeta del catálogo tiene su ilustración", () => {
  const fuente = readFileSync(new URL("../app/(publica)/explorar/ilustracion.tsx", import.meta.url), "utf-8");
  const mapa = fuente.slice(fuente.indexOf("const DIBUJOS"));
  for (const c of CATALOGO) assert.match(mapa, new RegExp(`(^|[\\s{,])"?${c.id}"?:`, "m"), c.id);
});
